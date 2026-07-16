from django.db import models
from django.contrib.auth.models import AbstractUser

# Create your models here.

class User(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Admin'),
        ('Patient', 'Patient'),
        ('Pharmacists', 'Pharmacist'),
        ('Pharmacy Owner', 'Pharmacy Owner'),
    )
    role = models.CharField(max_length=50, choices=ROLE_CHOICES, default='patient')
    phone= models.CharField(max_length=15, blank=True, null=True)
    
    groups = models.ManyToManyField('auth.Group', related_name='api_user_set', blank=True)
    user_permissions = models.ManyToManyField('auth.Permission', related_name='api_user_set_perm', blank=True)

    def __str__(self):
        return self.username
    

class Pharmacy(models.Model):
    name = models.CharField(max_length=100)
    address = models.TextField()
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='pharmacies')

    def __str__(self):
        return self.name
    

class Drugs(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.PositiveIntegerField()
    pharmacy = models.ForeignKey(Pharmacy, on_delete=models.CASCADE, related_name='drugs')

    def __str__(self):
        return self.name
    
class Order(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    )
    patient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='orders')
    drug = models.ForeignKey(Drugs, on_delete=models.CASCADE, related_name='orders')
    quantity = models.PositiveIntegerField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order {self.id} - {self.patient.username} - {self.drug.name}"

class Delivery(models.Model):
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='delivery')
    address = models.TextField()
    delivery_date = models.DateTimeField()
    delivered = models.BooleanField(default=False)

    def __str__(self):
        return f"Delivery for Order {self.order.id} - {self.order.patient.username}"



class Payment(models.Model):
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='payment')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_date = models.DateTimeField(auto_now_add=True)
    payment_method = models.CharField(max_length=50)

    def __str__(self):
        return f"Payment for Order {self.order.id} - {self.amount}"
    