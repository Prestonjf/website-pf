from unittest.mock import MagicMock, patch

from website_pf_api.repositories.mysql_repository import MySQLRepository


def test_mysql_select_returns_rows_and_closes_resources(logger):
    expected_rows = [(1, "Test Post"), (2, "Another Post")]
    cursor = MagicMock()
    cursor.__iter__.return_value = iter(expected_rows)
    connection = MagicMock()
    connection.cursor.return_value = cursor
    query = "SELECT id, post_name FROM post WHERE author_id=%s"
    params = [7]

    with patch(
        "website_pf_api.repositories.mysql_repository.mysql.connector.connect",
        return_value=connection,
    ) as connect:
        records = MySQLRepository(logger).mysql_select(query, params)

    assert records == expected_rows
    connect.assert_called_once()
    connection.cursor.assert_called_once_with(prepared=True)
    cursor.execute.assert_called_once_with(query, params)
    cursor.close.assert_called_once()
    connection.close.assert_called_once()
