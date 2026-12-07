from os import environ

from website_pf_shared.utils import utils


def test_get_s3_object_reads_and_decodes_object_body(mock_s3_client):
    bucket = environ["S3_WEBSITE_PF_BUCKET"]
    key = "test-utils/post.html"
    mock_s3_client.put_object(Bucket=bucket, Key=key, Body=b"file contents")

    result = utils.get_s3_object(f"s3://{bucket}/{key}")

    assert result == "file contents"


def test_get_s3_public_url_appends_s3_path_to_host():
    result = utils.get_s3_public_url("https://cdn.example.com", "s3://post-bucket/posts/post.html")

    assert result == "https://cdn.example.com/posts/post.html"