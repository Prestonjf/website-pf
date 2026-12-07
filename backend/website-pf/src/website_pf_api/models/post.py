from dataclasses import dataclass, field
from website_pf_api.models.common import WebsitePfJSONWizard


@dataclass
class Author(WebsitePfJSONWizard):
    id: str = ''
    name: str = ''
    username: str = ''


@dataclass
class Post(WebsitePfJSONWizard):
    id: str = ''
    name: str = ''
    id_name: str = ''
    summary: str = ''
    html_file: str = ''
    primary_image_file: str = ''
    primary_image_thumbnail: str = ''
    views: int = 0
    created_date: str = ''
    updated_date: str = ''
    tags: list = field(default_factory=list)
    author: Author = None
