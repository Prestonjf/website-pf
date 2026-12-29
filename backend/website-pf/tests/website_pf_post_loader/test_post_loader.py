import json
from unittest.mock import MagicMock

import pytest
from ruamel.yaml import YAML
from ruamel.yaml.compat import StringIO

from website_pf_post_loader import app


@pytest.mark.parametrize("extension", ["json", "yml", "both"])
def test_website_pf_post_loader(monkeypatch, mock_s3_client, mock_post_config_yaml, extension):
    yaml = YAML(typ="safe")
    stream = StringIO()
    if extension in ("json", "both"):
        mock_s3_client.put_object(
            Bucket="mock-website-pf-bucket", Key="upload/test-post/config.json", Body=json.dumps(mock_post_config_yaml)
        )
    if extension in ("yml", "both"):
        yaml.dump(mock_post_config_yaml if extension == "yml" else {}, stream)
        mock_s3_client.put_object(
            Bucket="mock-website-pf-bucket", Key="upload/test-post/config.yml", Body=stream.getvalue().encode()
        )
    mock_s3_client.put_object(
        Bucket="mock-website-pf-bucket", Key="upload/test-post/post.html", Body=b"<html><body>Test Post</body></html>"
    )
    monkeypatch.setattr(app, "get_add_author", lambda username, display_name: 1)
    monkeypatch.setattr(app, "create_update_post", lambda post_config, mode: 1)

    app.s3_client = mock_s3_client
    response = app.lambda_handler({}, {})
    assert response == "done"
    config = mock_s3_client.get_object(Bucket="mock-website-pf-bucket", Key="posts/test-post/config.json")
    assert config["ContentType"] == "application/json"
    published = json.loads(config["Body"].read())
    assert published["id"] == "test-post"
    assert published["htmlFile"] != "post.html"
    assert published["post_db_id"] == 1


def test_get_add_author():
    app.mysql_repository.mysql_select = MagicMock(return_value=[[1]])
    author_id = app.get_add_author("testuser", "Test User")
    assert author_id == 1

    app.mysql_repository.mysql_select = MagicMock(return_value=[])
    app.mysql_repository.mysql_modify = MagicMock(return_value=2)
    author_id = app.get_add_author("newuser", "New User")
    assert author_id == 2


def test_create_update_post():
    post_config = {
        "id": 1,
        "title": "Test Post",
        "name": "test-post",
        "tags": ["test", "post"],
        "htmlFile": "post.html",
        "primaryImageFile": "primary.jpg",
        "primaryImageThumbnail": "primary-thumb.jpg",
        "summary": "A test post.",
        "author_id": 1,
        "author": {"author_id": 1, "username": "testuser", "display_name": "Test User", "id": 1},
        "content": "This is a test post.",
        "status": "published",
    }
    app.mysql_repository.mysql_modify = MagicMock(return_value=1)
    post_id = app.create_update_post(post_config, "create")
    assert post_id == 1

    app.mysql_repository.mysql_modify = MagicMock(return_value=1)
    post_id = app.create_update_post(post_config, "update")
    assert post_id == 1


def test_html_replace():
    data = "my site $$_domain_$$"
    updated_data = app.replace_html_dynamic_values(data)
    assert updated_data == "my site http://localhost:3001/site/0.7.0"

