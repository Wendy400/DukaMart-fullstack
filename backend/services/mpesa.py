import base64
import os
import re
import time
from datetime import datetime
from zoneinfo import ZoneInfo

import requests
from requests.auth import HTTPBasicAuth

_token_cache = {"value": None, "expires_at": 0}


def normalize_phone(raw_number):
    """Return a valid Kenyan mobile number in international format."""
    phone = re.sub(r"[\s+\-]", "", raw_number or "")
    if phone.startswith("0"):
        phone = "254" + phone[1:]
    return phone if re.fullmatch(r"254[17]\d{8}", phone) else None


def _env(name):
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Missing environment variable: {name}")
    return value


def _base_url():
    return _env("DARAJA_BASE_URL").rstrip("/")


def get_access_token():
    if _token_cache["value"] and time.time() < _token_cache["expires_at"]:
        return _token_cache["value"]

    response = requests.get(
        f"{_base_url()}/oauth/v1/generate?grant_type=client_credentials",
        auth=HTTPBasicAuth(_env("DARAJA_CONSUMER_KEY"), _env("DARAJA_CONSUMER_SECRET")),
        timeout=30,
    )
    response.raise_for_status()
    data = response.json()

    _token_cache["value"] = data["access_token"]
    _token_cache["expires_at"] = time.time() + int(data.get("expires_in", 3599)) - 60
    return _token_cache["value"]


def _password_and_timestamp():
    shortcode = _env("DARAJA_SHORTCODE")
    passkey = _env("DARAJA_PASSKEY")
    timestamp = datetime.now(ZoneInfo("Africa/Nairobi")).strftime("%Y%m%d%H%M%S")
    password = base64.b64encode(f"{shortcode}{passkey}{timestamp}".encode()).decode()
    return shortcode, password, timestamp


def _post(path, payload):
    response = requests.post(
        f"{_base_url()}{path}",
        json=payload,
        headers={
            "Authorization": f"Bearer {get_access_token()}",
            "Content-Type": "application/json",
        },
        timeout=30,
    )
    if response.status_code == 401:
        _token_cache["value"] = None      # force a fresh token next time
    return response


def _json_or_empty(response):
    try:
        return response.json()
    except ValueError:
        return {}


def initiate_stk_push(phone_number, amount, order_id):
    shortcode, password, timestamp = _password_and_timestamp()

    response = _post("/mpesa/stkpush/v1/processrequest", {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int(amount),
        "PartyA": phone_number,
        "PartyB": shortcode,
        "PhoneNumber": phone_number,
        "CallBackURL": _env("DARAJA_CALLBACK_URL"),
        "AccountReference": f"DukaMart-{order_id}",
        "TransactionDesc": f"Payment for order {order_id}",
    })

    body = _json_or_empty(response)
    response.raise_for_status()
    return body


def query_stk_status(checkout_request_id):
    shortcode, password, timestamp = _password_and_timestamp()

    response = _post("/mpesa/stkpushquery/v1/query", {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "CheckoutRequestID": checkout_request_id,
    })

    body = _json_or_empty(response)

    if not response.ok:
        message = str(body.get("errorMessage", "")).lower()
        if "being processed" in message:
            # Daraja's way of saying "not finished yet": same as ResultCode 4999
            return {
                "ResponseCode": "0",
                "ResultCode": "4999",
                "ResultDesc": body.get("errorMessage"),
            }
        response.raise_for_status()

    return body