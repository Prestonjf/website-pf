import base64
import json

from website_pf_api.utils.utils import get_authorization_client_id


def test_get_authorization_client_id(flask_request_context):
    token_claims = base64.b64encode(json.dumps({"client_id": "test-client"}).encode()).decode().rstrip("=")
    headers = {"Authorization": f"Bearer header.{token_claims}.signature"}

    with flask_request_context(path="/", headers=headers):
        assert get_authorization_client_id() == "test-client"
