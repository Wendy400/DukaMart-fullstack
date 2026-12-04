from django.db import models

# Create your models here.

class Product(models.Model):

    name = models.CharField(max_length=200)

    sku = models.CharField(max_length=50, unique=True)

    category = models.CharField(max_length=100)

    price = models.DecimalField(max_digits=10, decimal_places=2)

    description = models.TextField(blank=True)

    image = models.URLField(blank=True)

    stock = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):
        return self.name
