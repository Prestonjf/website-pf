from os import getenv

from boto3 import client
from pytest import fixture
from moto import mock_aws


@fixture(scope='session')
def mock_s3_client():

    with mock_aws():
        s3_client = client('s3', region_name=getenv('AWS_REGION') or 'us-east-1')

        s3_client.create_bucket(Bucket=getenv('S3_WEBSITE_PF_BUCKET'))

        yield s3_client
