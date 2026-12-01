from __future__ import annotations

from uuid import UUID

import sqlalchemy as sa

from worship_support.api.core.usecase import In as CoreIn
from worship_support.api.core.usecase import Out as CoreOut
from worship_support.api.core.validate import typecheck
from worship_support.api.domain.workspace_member.workspace_member_repository import WorkspaceMemberRepository


# #
# input

class Input(CoreIn):
    user_id: UUID


# #
# output

class Output(CoreOut):
    pass


# #
# usecase

@typecheck
async def get_only_access(*, session, input: Input, workspace_id: UUID) -> Output:
    # find
    member = await WorkspaceMemberRepository.tenanted_find_by_user(
        session=session,
        workspace_id=workspace_id,
        user_id=input.user_id,
    )
    if member is None or not member.status.is_("REMOVED"):
        return Output(
            data={"removed": False, "documents": [], "groups": []},
            event=[],
        )
    access = await preserved(
        session=session,
        member_id=member.id,
    )

    # return
    return Output(
        data={"removed": True, **access},
        event=[],
    )


# #
# preserved

async def preserved(*, session, member_id: UUID) -> dict:
    documents = (
        await session.execute(
            sa.text(
                """
                SELECT d.name, g.role FROM document_grant g
                JOIN document d ON d.workspace_id = g.workspace_id AND d.id = g.document_id AND d.trashed_at IS NULL
                WHERE g.member_id = :m AND g.revoked_at IS NULL AND g.role <> 'OWNER'
                ORDER BY normalize_name(d.name)
                """
            ),
            {"m": member_id},
        )
    ).mappings().all()
    groups = (
        await session.execute(
            sa.text(
                """
                SELECT wg.name FROM workspace_group_member gm
                JOIN workspace_group wg ON wg.workspace_id = gm.workspace_id AND wg.id = gm.group_id AND wg.deleted_at IS NULL
                WHERE gm.member_id = :m AND gm.removed_at IS NULL
                ORDER BY normalize_name(wg.name)
                """
            ),
            {"m": member_id},
        )
    ).scalars().all()
    return {
        "documents": [
            {"name": row["name"], "role": row["role"]} for row in documents
        ],
        "groups": list(groups),
    }
