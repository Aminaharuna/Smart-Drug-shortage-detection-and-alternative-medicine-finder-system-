from django.db import migrations, models


def normalize_roles(apps, schema_editor):
    User = apps.get_model('api', 'User')
    role_mapping = {
        'Admin': 'admin',
        'Patient': 'patient',
        'Pharmacist': 'pharmacist',
        'Pharmacists': 'pharmacist',
        'Pharmacy Owner': 'pharmacy_owner',
        'Delivery Person': 'delivery_person',
    }

    for old_role, new_role in role_mapping.items():
        User.objects.filter(role=old_role).update(role=new_role)


def restore_roles(apps, schema_editor):
    User = apps.get_model('api', 'User')
    role_mapping = {
        'patient': 'Patient',
        'pharmacist': 'Pharmacists',
        'pharmacy_owner': 'Pharmacy Owner',
        'delivery_person': 'Delivery Person',
    }

    for new_role, old_role in role_mapping.items():
        User.objects.filter(role=new_role).update(role=old_role)


class Migration(migrations.Migration):
    dependencies = [
        ('api', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(normalize_roles, restore_roles),
        migrations.AlterField(
            model_name='user',
            name='role',
            field=models.CharField(
                choices=[
                    ('admin', 'Admin'),
                    ('patient', 'Patient'),
                    ('pharmacist', 'Pharmacist'),
                    ('pharmacy_owner', 'Pharmacy Owner'),
                    ('delivery_person', 'Delivery Person'),
                ],
                default='patient',
                max_length=50,
            ),
        ),
    ]
