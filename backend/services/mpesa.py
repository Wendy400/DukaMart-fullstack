import os
import requests
from requests.auth import HTTPBasicAuth
import base64
from datetime import datetime
from zoneinfo import ZoneInfo




def get_access_token():
    # Read Daraja credentials from environment variables
    consumer_key = os.getenv("DARAJA_CONSUMER_KEY")
    consumer_secret = os.getenv("DARAJA_CONSUMER_SECRET")

    # Safaricom sandbox authentication URL
    url = (
        f"{os.getenv('DARAJA_BASE_URL')}"
        "/oauth/v1/generate?grant_type=client_credentials"
    )

    # Send authentication request to Safaricom
    response = requests.get(
        url,
        auth=HTTPBasicAuth(consumer_key, consumer_secret),
        timeout=30,
    )

    # Raise an error if authentication fails
    response.raise_for_status()

    # Extract and return the access token
    return response.json()["access_token"]




def initiate_stk_push(phone_number, amount, order_id):
    # Get an access token from Safaricom
    access_token = get_access_token()

    # Read payment configuration
    shortcode = os.getenv("DARAJA_SHORTCODE")
    passkey = os.getenv("DARAJA_PASSKEY")
    callback_url = os.getenv("DARAJA_CALLBACK_URL")
    base_url = os.getenv("DARAJA_BASE_URL")

    # Generate timestamp using Kenyan time
    timestamp = datetime.now(
        ZoneInfo("Africa/Nairobi")
    ).strftime("%Y%m%d%H%M%S")

    # Generate the STK Push password
    password_string = shortcode + passkey + timestamp

    password = base64.b64encode(
        password_string.encode()
    ).decode("utf-8")

    # Safaricom STK Push endpoint
    url = f"{base_url}/mpesa/stkpush/v1/processrequest"

    # Prepare the payment request
    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int(amount),
        "PartyA": phone_number,
        "PartyB": shortcode,
        "PhoneNumber": phone_number,
        "CallBackURL": callback_url,
        "AccountReference": f"DukaMart-{order_id}",
        "TransactionDesc": f"Payment for order {order_id}",
    }

    # Send request to Safaricom
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30,
    )

    response.raise_for_status()

    return response.json()



def query_stk_status(checkout_request_id):
    access_token = get_access_token()

    shortcode = os.getenv("DARAJA_SHORTCODE")
    passkey = os.getenv("DARAJA_PASSKEY")
    base_url = os.getenv("DARAJA_BASE_URL")

    timestamp = datetime.now(
        ZoneInfo("Africa/Nairobi")
    ).strftime("%Y%m%d%H%M%S")

    password_string = shortcode + passkey + timestamp

    password = base64.b64encode(
        password_string.encode()
    ).decode("utf-8")

    url = f"{base_url}/mpesa/stkpushquery/v1/query"

    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "CheckoutRequestID": checkout_request_id,
    }

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30,
    )

    response.raise_for_status()

    return response.json()
