from unittest.mock import patch

from ruamel.yaml import YAML
from ruamel.yaml.compat import StringIO

from website_pf_post_loader.services import post_service


def test_generate_featured_writes_featured_posts(monkeypatch):
    monkeypatch.setenv("FEATURED_POSTS", "first-post,second-post")

    with patch.object(post_service, "_put_file_website_bucket") as put_file:
        result = post_service.generate_featured()

    assert result is True
    put_file.assert_called_once()
    key, content, cache_control, content_type = put_file.call_args.args
    assert key == "featured.yml"
    assert YAML(typ="safe").load(StringIO(content.decode())) == {
        "featured": ["first-post", "second-post"]
    }
    assert cache_control == "maxage=0,s-maxage=0"
    assert content_type == "text/yaml"
