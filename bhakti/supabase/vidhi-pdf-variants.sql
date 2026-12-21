-- Vidhi bookmarks/notes, and more PDF languages plus an optional edition label per file.
alter table public.practice_marks drop constraint if exists practice_marks_item_check;
alter table public.practice_marks add constraint practice_marks_item_check
  check (char_length(item) <= 40 and item ~ '^(gita|ram|sa|manas|kb|vidhi):[a-z0-9.:-]+$');
alter table public.practice_notes drop constraint if exists practice_notes_item_check;
alter table public.practice_notes add constraint practice_notes_item_check
  check (char_length(item) <= 40 and item ~ '^(gita|ram|sa|manas|kb|vidhi):[a-z0-9.:-]+$');

alter table public.pdf_files drop constraint if exists pdf_files_lang_check;
alter table public.pdf_files add constraint pdf_files_lang_check
  check (lang in ('en','hi','hinglish','bn','or','ta','te','mr','gu','kn','ml','pa','as','ne','sa'));
alter table public.pdf_files add column if not exists label text check (label is null or char_length(label) <= 40);
