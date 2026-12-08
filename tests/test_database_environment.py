def test_supported_postgresql_and_extension_versions(db_admin):
    server = db_admin.execute("SELECT current_setting('server_version_num')::integer").fetchone()[0]
    assert 170000 <= server < 180000
    extensions = dict(db_admin.execute(
        "SELECT extname,extversion FROM pg_catalog.pg_extension WHERE extname IN ('vector','pgcrypto')"
    ).fetchall())
    assert 'vector' in extensions and 'pgcrypto' in extensions
    vector_version = tuple(int(part) for part in extensions['vector'].split('.')[:3])
    assert vector_version >= (0,5,0)


def test_designated_table_owner_can_use_extension_schema(db_admin):
    can_use = db_admin.execute(
        "SELECT has_schema_privilege('darkmind_owner','extensions','USAGE')"
    ).fetchone()[0]
    assert can_use is True
