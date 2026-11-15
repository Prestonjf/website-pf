import json
from pathlib import Path

from pytest import fixture
from ruamel.yaml import YAML


def read_yaml_file(file_path):
    """Read a YAML file and return its parsed contents."""
    yaml = YAML(typ='safe')
    with Path(file_path).open('r', encoding='utf-8') as handle:
        return yaml.load(handle)


def read_json_file(file_path):
    """Read a JSON file and return its parsed contents."""
    with Path(file_path).open('r', encoding='utf-8') as handle:
        return json.load(handle)


@fixture(scope='session')
def mock_post_config_yaml():
    return read_yaml_file('tests/resources/mock_post_config.yml')


@fixture(scope='session')
def mock_post_json():
    return read_json_file('tests/resources/mock_post.json')


@fixture(scope='session')
def mock_search_posts_json():
    return read_json_file('tests/resources/mock_search_posts.json')
