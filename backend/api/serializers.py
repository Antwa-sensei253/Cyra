from rest_framework import serializers

class ResumeCreateSerializer(serializers.Serializer):
    name = serializers.CharField(required=False)
    content = serializers.CharField(required=True)

from api.models import Profile

class ProfileSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(source='user.email', read_only=True)

    class Meta:
        model = Profile
        fields = ['name', 'image', 'educations', 'email']
