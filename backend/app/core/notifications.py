# app/core/notifications.py

import time
from typing import Iterable, Mapping, Optional

import boto3
from botocore.exceptions import BotoCoreError, ClientError

from app.core.config import get_settings

settings = get_settings()

# Cliente SES
_ses = boto3.client(
    "sesv2",
    region_name=settings.AWS_REGION,
    aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
)

# Cliente SNS
_sns = boto3.client(
    "sns",
    region_name=settings.AWS_REGION,
    aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
    aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
)


def send_email(
    to: str | Iterable[str],
    subject: str,
    text: str,
    html: Optional[str] = None,
    *,
    tags: Optional[Mapping[str, str]] = None,
    reply_to: Optional[Iterable[str]] = None,
) -> str:
    """
    Envía un email con Amazon SES v2.
    Devuelve el MessageId.
    """
    if isinstance(to, str):
        to = [to]

    content = {
        "Simple": {
            "Subject": {"Data": subject, "Charset": "UTF-8"},
            "Body": {
                "Text": {"Data": text, "Charset": "UTF-8"}
            }
        }
    }

    if html:
        content["Simple"]["Body"]["Html"] = {"Data": html, "Charset": "UTF-8"}

    kwargs = {
        "FromEmailAddress": settings.SES_FROM,
        "Destination": {"ToAddresses": list(to)},
        "Content": content,
    }

    if settings.SES_CONFIGURATION_SET:
        kwargs["ConfigurationSetName"] = settings.SES_CONFIGURATION_SET

    if tags:
        kwargs["EmailTags"] = [{"Name": k, "Value": v} for k, v in tags.items()]

    if reply_to:
        kwargs["ReplyToAddresses"] = list(reply_to)

    if settings.SES_IN_SANDBOX:
        time.sleep(1.1)

    try:
        resp = _ses.send_email(**kwargs)
        return resp["MessageId"]
    except (ClientError, BotoCoreError) as e:
        raise RuntimeError(f"SES send_email failed: {e}")


def send_sms(phone_number: str, message: str, transactional: bool = True) -> str:
    """
    Envía SMS via Amazon SNS.
    Teléfono en formato E.164 (+57...).
    Devuelve MessageId.
    """
    attrs = {
        "AWS.SNS.SMS.SMSType": {
            "DataType": "String",
            "StringValue": "Transactional" if transactional else "Promotional",
        }
    }

    #try:
    resp = _sns.publish(
        PhoneNumber=phone_number,
        Message=message,
        MessageAttributes=attrs,
    )
    return resp["MessageId"]
#    except (ClientError, BotoCoreError) as e:
#        raise RuntimeError(f"SNS publish failed: {e}")
