# Security Specification: Daily Catering Jogja

## 1. Data Invariants
1. **Public Catalog, Admin-Only Mutation**: Any visitor (authenticated or anonymous) may read `/weekly_menus/{menuId}`, `/package_pricelists/{packageId}`, and `/food_gallery_videos/{videoId}` to browse weekly menus, package pricelists, and food gallery videos, while only verified Admin/Author accounts (`dailycateringjogja@gmail.com` with `email_verified == true`, an existing `/admins/{uid}` record, or an exact verified email match in `/admin_invites/{inviteId}`) may create, update, or delete menu, pricelist, or video gallery items.
2. **Zero Self-Escalation**: Standard signed-in users cannot create or alter `/admins/{adminUid}` or `/admin_invites/{inviteId}` documents. Only an existing verified Admin can manage these registries; non-admins can only read (`get`) their own UID record or normalized email invite document.
3. **Strict Schema & Server Timestamps**: Every `/weekly_menus/{menuId}` write must match `WeeklyMenu` field types, enums (`packageId`, `day`, `session`), length limits (`name <= 120`, `description <= 500`, `note <= 160`), `updatedBy == request.auth.uid`, and `request.time` timestamp integrity (`createdAt` immutable after creation). Every `/package_pricelists/{packageId}` write must match exact `packageId` enum, strict keys (`tagline`, `summary`, `image`, `reusable`, `disposable`), `image <= 200000`, integer bounds `0..100000000` on all 6 tier prices (`harian1`, `harian2`, `makan5`, `makan10`, `makan20`, `makan40`) for both packaging maps, `updatedBy == request.auth.uid`, and `request.time` timestamp integrity. Every `/food_gallery_videos/{videoId}` write must enforce `id == videoId`, valid `category` enum, bounded strings (`title <= 100`, `caption <= 240`, `duration <= 16`, `packageTag <= 40`, `videoUrl <= 500`, `thumbnailUrl <= 200000`), integer `sortOrder` (`0..9999`), `updatedBy == request.auth.uid`, and `request.time` timestamp integrity. Every `/admin_invites/{inviteId}` write must match lowercase `email`, deterministic `id == emailToId(email)`, `addedBy == request.auth.uid`, and `createdAt == request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Anonymous user attempts `setDoc` on `/weekly_menus/reguler-senin-lunch`, `/package_pricelists/reguler`, or `/food_gallery_videos/video_1`.
2. Signed-in non-admin Google user attempts `updateDoc` on `/weekly_menus/reguler-senin-lunch`, `/package_pricelists/reguler`, or `/food_gallery_videos/video_1`.
3. Spoofed admin email with `email_verified: false` attempts `setDoc` on `/weekly_menus/reguler-senin-lunch` or `/food_gallery_videos/video_1`.
4. Non-admin user attempts `setDoc` on `/admin_invites/{emailToId(theirOwnEmail)}` to self-escalate to admin.
5. Admin attempts shadow field injection (`{ ...validMenu, isFeatured: true }`) on `/weekly_menus/reguler-senin-lunch`, extra tier key in `/package_pricelists/reguler`, or unallowed key in `/food_gallery_videos/video_1`.
6. Admin attempts `create` with a spoofed `updatedBy` UID not equal to `request.auth.uid`.
7. Admin attempts `create` with a client-forged `createdAt` timestamp not equal to `request.time`.
8. Admin attempts `update` modifying immutable `createdAt`, `id`, `packageId`, `day`, or `session`.
9. Admin attempts `create` with negative price (`harian1: -1000`), negative `sortOrder`, oversized `description` / `caption`, or empty `name` / `title`.
10. Admin attempts `create` with an invalid `packageId` (`"vip-gold"`), invalid `day` (`"Sabtu"`), or invalid video `category`.
11. Attacker attempts `setDoc` with poisoned path ID (`/admin_invites/invalid@id.com` or `/food_gallery_videos/bad$id`).
12. Signed-in non-admin attempts `list` on `/admin_invites` or `get` on another user's `/admin_invites/{otherInviteId}` to enumerate admin emails.
