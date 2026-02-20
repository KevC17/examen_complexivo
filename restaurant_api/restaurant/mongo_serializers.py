from rest_framework import serializers

class MenuSerializer(serializers.Serializer):
    _id = serializers.CharField(max_length=120)
    name = serializers.CharField(max_length=120)
    category = serializers.CharField(max_length=120)
    price = serializers.FloatField()
    is_available = serializers.BooleanField(default=True)
    created_at = serializers.DateField(required=False)

class OrderEventsSerializer(serializers.Serializer):
    _id = serializers.CharField(max_length=120)
    order_id = serializers.IntegerField()
    EVENT_TYPE = [("CREATED", "CREATED"),
                  ("SENT_TO_KITCHEN","SENT_TO_KITCHEN"),
                  ("SERVED","SERVED"),
                  ("PAID","PAID"),
                  ("CANCELLED","CANCELLED")]
    event_type = serializers.ChoiceField(choices=EVENT_TYPE)
    SOURCE = [("WEB", "WEB"),
              ("MOBILE","MOBILE"),
              ("SYSTEM","SYSTEM")]
    source = serializers.ChoiceField(choices=SOURCE)
    note = serializers.CharField(required=False, allow_blank=True)
    created_at = serializers.DateField(required=False)