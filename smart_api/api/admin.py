from django.contrib import admin
from .models import User, Pharmacy, Drugs, Order, Delivery, Payment

# Register your models here.
admin.site.register(User)
admin.site.register(Pharmacy)
admin.site.register(Drugs)
admin.site.register(Order)
admin.site.register(Delivery)
admin.site.register(Payment)