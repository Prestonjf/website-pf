from logging import getLogger
from os import environ
from unittest.mock import patch
from zipfile import ZipFile

from aws_cdk import aws_lambda
import pytest

environ['LOG_LEVEL'] = 'WARNING'
environ['STAGE'] = 'pfrazier-test'
environ['REGION'] = 'us-east-1'
environ['ACCOUNT_ID'] = '123456789012'


# Mock SSM parameter values for testing
SSM_PARAMETER_VALUES = {
    "/pfrazier-test/domain/name": "prestonfrazier.net",
    "/pfrazier-test/domain/acm/arn": "arn:aws:acm:us-east-1:123456789012:certificate/12345678",
    "/pfrazier-test/vpc/id": "vpc-12345678",
    "/pfrazier-test/vpc/subnet/id": "subnet-12345678",
    "/pfrazier-test/vpc/sg/id": "sg-12345678",
    "/pfrazier-test/waf/cloudfront/arn": "arn:aws:wafv2:us-east-1:123456789012:global/webacl/test/12345678",
    "/pfrazier-test/website-pf/rds/hostname": "test-db.example.com",
    "/pfrazier-test/website-pf/rds/schema": "website_pf",
    "/pfrazier-test/website-pf/rds/username": "testuser",
    "/pfrazier-test/website-pf/rds/password": "testpassword",
}


def mock_get_ssm_parameter(name: str, default_value: str = ""):
    """Mock implementation of get_ssm_parameter that returns values based on parameter name."""
    return SSM_PARAMETER_VALUES.get(name, default_value)


@pytest.fixture(scope="session")
def mock_config_ssm():
    """Fixture that patches Config.get_ssm_parameter to return test values."""
    with patch('config.Config.get_ssm_parameter', side_effect=mock_get_ssm_parameter):
        yield


@pytest.fixture(scope="session")
def logger():
    return getLogger()


@pytest.fixture()
def mock_lambda_layer_asset(monkeypatch, tmp_path):
    mock_zip = tmp_path / "mock-lambda-layer.zip"
    with ZipFile(mock_zip, "w") as archive:
        archive.writestr("python/mock_dependency.py", "")

    original_from_asset = aws_lambda.Code.from_asset

    def from_asset(path, *args, **kwargs):
        if kwargs.get("bundling") is not None:
            return original_from_asset(str(mock_zip))
        return original_from_asset(path, *args, **kwargs)

    monkeypatch.setattr(aws_lambda.Code, "from_asset", staticmethod(from_asset))
    return mock_zip


pytest_plugins = [
    'tests.fixtures.cdk_mocks'
]
