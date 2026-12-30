grant usage on schema public to anon, authenticated;

grant select on public.roles to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.vehicles to authenticated;
grant select, insert, update, delete on public.vehicle_groups to authenticated;
grant select, insert, update, delete on public.vehicle_group_members to authenticated;
grant select, insert, update, delete on public.documents to authenticated;
grant select, insert on public.history_events to authenticated;
grant insert on public.handoff_events to anon, authenticated;
grant select on public.handoff_events to authenticated;
grant select on public.notification_log to authenticated;
grant select, insert, update, delete on public.mail_drafts to authenticated;
grant select on public.email_sends to authenticated;

grant execute on function public.has_entitlement(text) to authenticated, anon;
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.guard_profile_privileges() to authenticated;
