CREATE INDEX ix_workspace_member_user_active ON workspace_member (user_id, workspace_id) WHERE status = 'ACTIVE';
