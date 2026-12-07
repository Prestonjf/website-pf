from dataclasses import dataclass

from dataclass_wizard import JSONWizard
from dataclass_wizard.enums import KeyCase

from website_pf_api.utils.constants import ErrorCode


class WebsitePfJSONWizard(JSONWizard):
    class Meta(JSONWizard.Meta):
        dump_case = KeyCase.CAMEL
        load_case = KeyCase.AUTO


@dataclass
class Error(WebsitePfJSONWizard):
    code: str
    message: str

    @classmethod
    def from_error_code(cls, error_code: ErrorCode):
        return cls(code=error_code.name, message=error_code.value)
