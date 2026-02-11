#!/bin/bash

# Helper script to manually confirm users during development
# Usage: ./confirm-user.sh <email> <user-type>
# Example: ./confirm-user.sh john@example.com business
# Example: ./confirm-user.sh jane@example.com customer

set -e

if [ $# -ne 2 ]; then
    echo "Usage: $0 <email> <user-type>"
    echo "Example: $0 john@example.com business"
    echo "Example: $0 jane@example.com customer"
    exit 1
fi

EMAIL=$1
USER_TYPE=$2

# Use email directly as username (updated to match frontend)
USERNAME="$EMAIL"

# Set User Pool ID based on user type
if [ "$USER_TYPE" = "business" ]; then
    USER_POOL_ID="us-east-1_gBwNe6dy5"
    echo "🏢 Confirming business user: $EMAIL"
elif [ "$USER_TYPE" = "customer" ]; then
    USER_POOL_ID="us-east-1_q4IcDOMr0"
    echo "👤 Confirming customer user: $EMAIL"
else
    echo "❌ Error: user-type must be 'business' or 'customer'"
    exit 1
fi

# Confirm the user
echo "🔧 Confirming user in User Pool: $USER_POOL_ID"
AWS_PROFILE=agora-dev aws cognito-idp admin-confirm-sign-up \
    --user-pool-id "$USER_POOL_ID" \
    --username "$USERNAME" \
    --region us-east-1

echo "✅ User $EMAIL confirmed successfully!"
echo "🔐 They can now login with their credentials." 