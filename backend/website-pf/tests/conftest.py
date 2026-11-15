import os
import pytest
from logging import getLogger


os.environ["AWS_ACCESS_KEY_ID"] = "testing"
os.environ["AWS_SECRET_ACCESS_KEY"] = "testing"
os.environ["AWS_SECURITY_TOKEN"] = "testing"
os.environ["AWS_SESSION_TOKEN"] = "testing"
os.environ["AWS_DEFAULT_REGION"] = "us-east-1"

os.environ['S3_WEBSITE_PF_BUCKET'] = 'mock-website-pf-bucket'


@pytest.fixture
def logger():
    return getLogger()


pytest_plugins = [
    "tests.fixtures.data",
    "tests.fixtures.flask",
    "tests.fixtures.s3"
]
