from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('orders', '0003_order_customer'),
    ]

    operations = [
        migrations.AddField(
            model_name='order',
            name='callback_result_code',
            field=models.IntegerField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='order',
            name='callback_receipt',
            field=models.CharField(blank=True, max_length=30),
        ),
    ]
