import json
from datetime import datetime
from unittest.mock import MagicMock
from flask import Flask
from website_pf_api.utils import constants
from website_pf_api.services.post_service import PostService


def test_get_recent_posts(logger):
    mysql_mock = MagicMock()
    mysql_mock.mysql_select = MagicMock(return_value=[])
    post_service = PostService(logger, mysql_mock)

    r = post_service.get_recent_posts()
    assert r.status_code == 200
    assert r.mimetype == constants.CONTENT_TYPE_JSON
    assert r.response == [b'{"posts": []}']


def test_search_posts(logger, mock_post_json, mock_search_posts_json):
    mysql_mock = MagicMock()
    mysql_mock.mysql_select = MagicMock(
        return_value=[(
            mock_post_json["name"],
            mock_post_json["id"],
            mock_post_json["primaryImageFile"],
            mock_post_json["htmlFile"],
            mock_post_json["summary"],
            mock_post_json["createdDate"],
            mock_post_json["updatedDate"],
            mock_post_json["author"]["username"],
            mock_post_json["author"]["name"],
            json.dumps({"tags": mock_post_json["tags"]}),
        )]
    )
    post_service = PostService(logger, mysql_mock)

    app = Flask(__name__)
    with app.test_request_context("/?q=test"):
        r = post_service.search_posts()
    assert r.status_code == 200
    assert r.mimetype == constants.CONTENT_TYPE_JSON
    assert r.get_json() == mock_search_posts_json


def test_get_tag_posts(logger):
    mysql_mock = MagicMock()
    mysql_mock.mysql_select = MagicMock(return_value=[])
    post_service = PostService(logger, mysql_mock)

    r = post_service.get_tag_posts("test")
    assert r.status_code == 200
    assert r.mimetype == constants.CONTENT_TYPE_JSON
    assert r.response == [b'{"posts": []}']


def test_get_tags(logger):
    mysql_mock = MagicMock()
    mysql_mock.mysql_select = MagicMock(
        return_value=[('{"tags": ["test"]}',), ('{"tags": ["python"]}',)]
    )
    post_service = PostService(logger, mysql_mock)

    r = post_service.get_tags()
    assert r.status_code == 200
    assert r.mimetype == constants.CONTENT_TYPE_JSON
    assert r.get_json() == {"tags": {"test": 1, "python": 1}}


def test_get_post(logger, mock_post_json):
    mysql_mock = MagicMock()
    mysql_mock.mysql_select = MagicMock(
        return_value=[(
            mock_post_json["name"],
            mock_post_json["id"],
            mock_post_json["primaryImageFile"],
            mock_post_json["htmlFile"],
            mock_post_json["summary"],
            mock_post_json["createdDate"],
            mock_post_json["updatedDate"],
            mock_post_json["author"]["username"],
            mock_post_json["author"]["name"],
            json.dumps({"tags": mock_post_json["tags"]}),
        )]
    )
    post_service = PostService(logger, mysql_mock)

    r = post_service.get_post("test")
    assert r.status_code == 200
    assert r.mimetype == constants.CONTENT_TYPE_JSON
    assert r.get_json() == mock_post_json


def test_format_post_response_isoformats_database_datetimes(logger):
    post_service = PostService(logger, MagicMock())
    database_record = (
        "test-post",
        "test-post",
        "thumbnail.jpg",
        "post.html",
        "A test summary",
        datetime(2026, 1, 1, 12, 34, 56),
        datetime(2026, 1, 2, 1, 2, 3),
        "test-user",
        "Test Author",
        json.dumps({"tags": ["test"]}),
    )

    post = post_service.format_post_response(database_record)

    assert post.created_date == "2026-01-01T12:34:56"
    assert post.updated_date == "2026-01-02T01:02:03"
