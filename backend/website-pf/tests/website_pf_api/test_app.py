from json import loads
from unittest.mock import patch

import pytest
from flask import Response
from markupsafe import Markup

import website_pf_api.app as app_module
from website_pf_shared.utils.exceptions import WebsitePfException


@pytest.mark.parametrize(
    ("handler_name", "service_method", "path", "handler_args", "service_args"),
    [
        ("get_recent_posts", "get_recent_posts", "/posts/recent", (), ()),
        ("search_posts", "search_posts", "/posts/search?q=test", (), ()),
        ("get_tags", "get_tags", "/posts/tags", (), ()),
        ("get_tag_posts", "get_tag_posts", "/posts/tags/test", ("<test>",), (Markup("&lt;test&gt;"),)),
        ("get_post", "get_post", "/post/test", ("<test>",), (Markup("&lt;test&gt;"),)),
    ],
)
def test_route_handlers_forward_to_post_service(
    handler_name, service_method, path, handler_args, service_args, flask_request_context
):
    expected_response = Response("ok")
    handler = getattr(app_module, handler_name)

    with flask_request_context(path=path, data={"request": "test"}, headers={"X-Test": "test"}):
        with patch.object(app_module.post_service, service_method, return_value=expected_response) as service_call:
            response = handler(*handler_args)

    assert response is expected_response
    service_call.assert_called_once_with(*service_args)


def test_lambda_handler_delegates_to_serverless_wsgi():
    event = {"path": "/posts/recent"}
    context = object()
    expected_response = {"statusCode": 200}

    with patch.object(app_module.serverless_wsgi, "handle_request", return_value=expected_response) as handle_request:
        response = app_module.lambda_handler(event, context)

    assert response == expected_response
    handle_request.assert_called_once_with(app_module.app, event, context)


def test_website_pf_exception_returns_json_error_response():
    event = {"httpMethod": "GET", "path": "/posts/recent", "headers": {}}
    with patch.object(
        app_module.post_service,
        "get_recent_posts",
        side_effect=WebsitePfException(code="post_not_found", message="Post was not found"),
    ):
        response = app_module.lambda_handler(event, object())

    assert response["statusCode"] == 500
    assert loads(response["body"]) == {"code": "post_not_found", "message": "Post was not found"}


def test_unhandled_exception_returns_generic_json_error_response():
    event = {"httpMethod": "GET", "path": "/posts/recent", "headers": {}}
    with patch.object(app_module.post_service, "get_recent_posts", side_effect=RuntimeError("sensitive details")):
        response = app_module.lambda_handler(event, object())

    assert response["statusCode"] == 500
    assert loads(response["body"]) == {
        "code": "INTERNAL_SERVER_ERROR",
        "message": "An unexpected error occurred",
    }


def test_http_exception_preserves_status_code():
    event = {"httpMethod": "GET", "path": "/does-not-exist", "headers": {}}
    response = app_module.lambda_handler(event, object())
    error_body = loads(response["body"])

    assert response["statusCode"] == 404
    assert error_body["code"] == "404"
