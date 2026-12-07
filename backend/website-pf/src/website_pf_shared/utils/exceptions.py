from enum import Enum


class WebsitePfErrorCode(Enum):
    pass


class WebsitePfException(Exception):
    def __init__(self, error_code: WebsitePfErrorCode | None = None, code: str = None, message: str = None):
        self.code = error_code.name if error_code else code
        self.message = error_code.value if error_code else message
        super().__init__(self.message)
