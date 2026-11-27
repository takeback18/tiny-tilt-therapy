-- Store products. Safe to rerun: existing rows are updated in place.
-- Never change a product id or file id after someone has bought it;
-- purchases and download links point to them. To stop selling something,
-- set active = 0 instead of deleting it, so past buyers can still download.
-- Section and order on the store page come from src/storeCatalog.ts.

INSERT INTO products (id, name, description, price_cents, image_url, active)
VALUES
  ('cg-hep-left', 'Torticollis HEP - Left', 'A 7-page illustrated home program for your child''s tight side. It covers stretches, tummy time four ways, and how to carry, feed and position your baby. It also includes rolling and sitting activities and a weekly tracker to use between therapy visits.', 999, '/covers/cg-hep.png', 1),
  ('cg-hep-right', 'Torticollis HEP - Right', 'A 7-page illustrated home program for your child''s tight side. It covers stretches, tummy time four ways, and how to carry, feed and position your baby. It also includes rolling and sitting activities and a weekly tracker to use between therapy visits.', 999, '/covers/cg-hep.png', 1),
  ('cg-standing', 'Supported Standing Playbook', 'Four simple standing activities that build leg strength, balance and walking readiness. Each one has a focus tip so you know what good practice looks like.', 599, '/covers/cg-standing.png', 1),
  ('cg-sitting', 'Side Sitting Playbook', 'Three easy activities that build core strength, balance and rotation, and help your baby get ready to crawl.', 499, '/covers/cg-sitting.png', 1),
  ('cg-hep-bundle', 'Caregiver HEP Bundle', 'Both torticollis home programs (left and right) plus both playbooks, for about 48% less than buying them separately ($30.96).', 1599, '/covers/cg-bundle.png', 1),
  ('cl-eval', 'Torticollis Evaluation - Fillable PDF', 'A 6-page CMT and plagiocephaly evaluation that takes you from intake to discharge. It includes severity grading and discharge criteria from the 2024 APTA CMT guideline, Argenta and CVAI measures, and a 7-visit progress tracker. You can type into it or print it.', 1499, '/covers/cl-eval.png', 1),
  ('cl-eval-word', 'Torticollis Evaluation - PDF + Word', 'The same evaluation plus an editable Word file, so you can add your clinic''s logo and adjust the wording.', 2499, '/covers/cl-eval-word.png', 1),
  ('cl-hep', 'Torticollis HEP (Left & Right) - Unbranded', 'Both sides, unbranded and ready to hand to families. Each is a 7-page illustrated program with stretches, tummy time, positioning, motor activities and a weekly tracker.', 1699, '/covers/cl-hep.png', 1),
  ('cl-standing', 'Supported Standing Playbook - Unbranded', 'An unbranded 3-page handout with four standing activities for pre-walkers, each with a focus cue.', 899, '/covers/cl-standing.png', 1),
  ('cl-sitting', 'Side Sitting Playbook - Unbranded', 'An unbranded 2-page handout with three side sitting activities for core strength, balance and crawling prep.', 799, '/covers/cl-sitting.png', 1),
  ('cl-hep-bundle', 'Clinician HEP Bundle', 'All four home programs for about 20% less than buying them separately ($33.97).', 2699, '/covers/cl-hep-bundle.png', 1),
  ('cl-starter', 'Torticollis Starter Kit', 'The fillable evaluation plus every home program, for about 22% less ($48.96 separately).', 3799, '/covers/cl-starter.png', 1),
  ('cl-complete', 'Complete Clinic Kit', 'Everything above, including the editable Word evaluation, for about 24% less ($58.96 separately).', 4499, '/covers/cl-complete.png', 1),
  ('torticollis-hep', 'Torticollis Home Exercise Program (Left & Right)', 'Retired.', 999, '/covers/torticollis-hep.png', 0),
  ('torticollis-hep-bundle', 'Torticollis Home Exercise Program Bundle (Branded + Unbranded)', 'Retired.', 1999, '/covers/torticollis-hep.png', 0),
  ('gross-motor-playbook', 'Gross Motor Playbook (Side Sitting & Supported Standing)', 'Retired.', 999, '/covers/gross-motor-playbook.png', 0),
  ('gross-motor-playbook-bundle', 'Gross Motor Playbook Bundle (Branded + Unbranded)', 'Retired.', 1999, '/covers/gross-motor-playbook.png', 0)
ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  description = excluded.description,
  price_cents = excluded.price_cents,
  image_url = excluded.image_url,
  active = excluded.active;

INSERT INTO product_files (id, product_id, label, r2_key, sort_order)
VALUES
  ('cg-hep-left-1', 'cg-hep-left', 'Left Torticollis HEP', 'guides/torticollis-hep-left.pdf', 1),
  ('cg-hep-right-1', 'cg-hep-right', 'Right Torticollis HEP', 'guides/torticollis-hep-right.pdf', 1),
  ('cg-standing-1', 'cg-standing', 'Supported Standing Playbook', 'guides/gross-motor-supported-standing.pdf', 1),
  ('cg-sitting-1', 'cg-sitting', 'Side Sitting Playbook', 'guides/gross-motor-side-sitting.pdf', 1),
  ('cg-hep-bundle-1', 'cg-hep-bundle', 'Left Torticollis HEP', 'guides/torticollis-hep-left.pdf', 1),
  ('cg-hep-bundle-2', 'cg-hep-bundle', 'Right Torticollis HEP', 'guides/torticollis-hep-right.pdf', 2),
  ('cg-hep-bundle-3', 'cg-hep-bundle', 'Supported Standing Playbook', 'guides/gross-motor-supported-standing.pdf', 3),
  ('cg-hep-bundle-4', 'cg-hep-bundle', 'Side Sitting Playbook', 'guides/gross-motor-side-sitting.pdf', 4),
  ('cl-eval-1', 'cl-eval', 'Torticollis Evaluation (Fillable PDF)', 'guides/torticollis-evaluation-fillable.pdf', 1),
  ('cl-eval-word-1', 'cl-eval-word', 'Torticollis Evaluation (Fillable PDF)', 'guides/torticollis-evaluation-fillable.pdf', 1),
  ('cl-eval-word-2', 'cl-eval-word', 'Torticollis Evaluation (Word)', 'guides/torticollis-evaluation.docx', 2),
  ('cl-hep-1', 'cl-hep', 'Left Torticollis HEP (Unbranded)', 'guides/torticollis-hep-left-unbranded.pdf', 1),
  ('cl-hep-2', 'cl-hep', 'Right Torticollis HEP (Unbranded)', 'guides/torticollis-hep-right-unbranded.pdf', 2),
  ('cl-standing-1', 'cl-standing', 'Supported Standing Playbook (Unbranded)', 'guides/gross-motor-supported-standing-unbranded.pdf', 1),
  ('cl-sitting-1', 'cl-sitting', 'Side Sitting Playbook (Unbranded)', 'guides/gross-motor-side-sitting-unbranded.pdf', 1),
  ('cl-hep-bundle-1', 'cl-hep-bundle', 'Left Torticollis HEP (Unbranded)', 'guides/torticollis-hep-left-unbranded.pdf', 1),
  ('cl-hep-bundle-2', 'cl-hep-bundle', 'Right Torticollis HEP (Unbranded)', 'guides/torticollis-hep-right-unbranded.pdf', 2),
  ('cl-hep-bundle-3', 'cl-hep-bundle', 'Supported Standing Playbook (Unbranded)', 'guides/gross-motor-supported-standing-unbranded.pdf', 3),
  ('cl-hep-bundle-4', 'cl-hep-bundle', 'Side Sitting Playbook (Unbranded)', 'guides/gross-motor-side-sitting-unbranded.pdf', 4),
  ('cl-starter-1', 'cl-starter', 'Torticollis Evaluation (Fillable PDF)', 'guides/torticollis-evaluation-fillable.pdf', 1),
  ('cl-starter-2', 'cl-starter', 'Left Torticollis HEP (Unbranded)', 'guides/torticollis-hep-left-unbranded.pdf', 2),
  ('cl-starter-3', 'cl-starter', 'Right Torticollis HEP (Unbranded)', 'guides/torticollis-hep-right-unbranded.pdf', 3),
  ('cl-starter-4', 'cl-starter', 'Supported Standing Playbook (Unbranded)', 'guides/gross-motor-supported-standing-unbranded.pdf', 4),
  ('cl-starter-5', 'cl-starter', 'Side Sitting Playbook (Unbranded)', 'guides/gross-motor-side-sitting-unbranded.pdf', 5),
  ('cl-complete-1', 'cl-complete', 'Torticollis Evaluation (Fillable PDF)', 'guides/torticollis-evaluation-fillable.pdf', 1),
  ('cl-complete-2', 'cl-complete', 'Torticollis Evaluation (Word)', 'guides/torticollis-evaluation.docx', 2),
  ('cl-complete-3', 'cl-complete', 'Left Torticollis HEP (Unbranded)', 'guides/torticollis-hep-left-unbranded.pdf', 3),
  ('cl-complete-4', 'cl-complete', 'Right Torticollis HEP (Unbranded)', 'guides/torticollis-hep-right-unbranded.pdf', 4),
  ('cl-complete-5', 'cl-complete', 'Supported Standing Playbook (Unbranded)', 'guides/gross-motor-supported-standing-unbranded.pdf', 5),
  ('cl-complete-6', 'cl-complete', 'Side Sitting Playbook (Unbranded)', 'guides/gross-motor-side-sitting-unbranded.pdf', 6),
  ('left', 'torticollis-hep', 'Left Torticollis HEP', 'guides/torticollis-hep-left.pdf', 1),
  ('right', 'torticollis-hep', 'Right Torticollis HEP', 'guides/torticollis-hep-right.pdf', 2),
  ('bundle-left', 'torticollis-hep-bundle', 'Left Torticollis HEP', 'guides/torticollis-hep-left.pdf', 1),
  ('bundle-right', 'torticollis-hep-bundle', 'Right Torticollis HEP', 'guides/torticollis-hep-right.pdf', 2),
  ('unbranded-left', 'torticollis-hep-bundle', 'Unbranded Left Torticollis HEP', 'guides/torticollis-hep-left-unbranded.pdf', 3),
  ('unbranded-right', 'torticollis-hep-bundle', 'Unbranded Right Torticollis HEP', 'guides/torticollis-hep-right-unbranded.pdf', 4),
  ('gm-side-sitting', 'gross-motor-playbook', 'Gross Motor Playbook - Side Sitting', 'guides/gross-motor-side-sitting.pdf', 1),
  ('gm-supported-standing', 'gross-motor-playbook', 'Gross Motor Playbook - Supported Standing', 'guides/gross-motor-supported-standing.pdf', 2),
  ('gm-bundle-side-sitting', 'gross-motor-playbook-bundle', 'Gross Motor Playbook - Side Sitting', 'guides/gross-motor-side-sitting.pdf', 1),
  ('gm-bundle-supported-standing', 'gross-motor-playbook-bundle', 'Gross Motor Playbook - Supported Standing', 'guides/gross-motor-supported-standing.pdf', 2),
  ('gm-unbranded-side-sitting', 'gross-motor-playbook-bundle', 'Unbranded Gross Motor Playbook - Side Sitting', 'guides/gross-motor-side-sitting-unbranded.pdf', 3),
  ('gm-unbranded-supported-standing', 'gross-motor-playbook-bundle', 'Unbranded Gross Motor Playbook - Supported Standing', 'guides/gross-motor-supported-standing-unbranded.pdf', 4)
ON CONFLICT(id) DO UPDATE SET
  product_id = excluded.product_id,
  label = excluded.label,
  r2_key = excluded.r2_key,
  sort_order = excluded.sort_order;
