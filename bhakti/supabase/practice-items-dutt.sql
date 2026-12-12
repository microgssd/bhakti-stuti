-- Allow reading marks and notes on Dutt's Ramayana sections ("dutt:<kanda>:<n>"). Already applied.
alter table public.practice_marks drop constraint if exists practice_marks_item_check;
alter table public.practice_marks add constraint practice_marks_item_check
  check (char_length(item) <= 40 and item ~ '^(gita|ram|sa|manas|kb|vidhi|dutt):[a-z0-9.:-]+$');
alter table public.practice_notes drop constraint if exists practice_notes_item_check;
alter table public.practice_notes add constraint practice_notes_item_check
  check (char_length(item) <= 40 and item ~ '^(gita|ram|sa|manas|kb|vidhi|dutt):[a-z0-9.:-]+$');
