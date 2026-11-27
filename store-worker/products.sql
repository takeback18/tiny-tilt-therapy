-- Store products. Safe to rerun: existing rows are updated in place.
-- Never change a product id or file id after someone has bought it;
-- purchases and download links point to them.

INSERT INTO products (id, name, description, price_cents, image_url, active)
VALUES
  (
    'torticollis-hep',
    'Torticollis Home Exercise Program (Left & Right)',
    'Printable home exercise programs with visual tracking activities and stretches. Includes separate left and right torticollis versions, so you can use the one that matches your baby.',
    999,
    '/covers/torticollis-hep.png',
    1
  ),
  (
    'torticollis-hep-bundle',
    'Torticollis Home Exercise Program Bundle (Branded + Unbranded)',
    'Everything in the Left & Right set, plus unbranded copies without the Tiny Tilt logo. Made for pediatric physical therapists who want to share them with their own families. Four PDFs in total.',
    1999,
    '/covers/torticollis-hep.png',
    1
  ),
  (
    'gross-motor-playbook',
    'Gross Motor Playbook (Side Sitting & Supported Standing)',
    'Printable play guides for two key gross motor skills. Each one explains why the skill matters, with simple ways to practice it at home through everyday play. Includes Side Sitting and Supported Standing.',
    999,
    '/covers/gross-motor-playbook.png',
    1
  ),
  (
    'gross-motor-playbook-bundle',
    'Gross Motor Playbook Bundle (Branded + Unbranded)',
    'Both Gross Motor Playbooks, plus unbranded copies without the Tiny Tilt logo. Made for pediatric physical therapists who want to share them with their own families. Four PDFs in total.',
    1999,
    '/covers/gross-motor-playbook.png',
    1
  )
ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  description = excluded.description,
  price_cents = excluded.price_cents,
  image_url = excluded.image_url,
  active = excluded.active;

-- File ids are global (used in download URLs), so bundle files get their own ids
-- even when they point at the same PDF as the branded product.
INSERT INTO product_files (id, product_id, label, r2_key, sort_order)
VALUES
  ('left',                            'torticollis-hep',             'Left Torticollis HEP',                                 'guides/torticollis-hep-left.pdf',                    1),
  ('right',                           'torticollis-hep',             'Right Torticollis HEP',                                'guides/torticollis-hep-right.pdf',                   2),
  ('bundle-left',                     'torticollis-hep-bundle',      'Left Torticollis HEP',                                 'guides/torticollis-hep-left.pdf',                    1),
  ('bundle-right',                    'torticollis-hep-bundle',      'Right Torticollis HEP',                                'guides/torticollis-hep-right.pdf',                   2),
  ('unbranded-left',                  'torticollis-hep-bundle',      'Unbranded Left Torticollis HEP',                       'guides/torticollis-hep-left-unbranded.pdf',          3),
  ('unbranded-right',                 'torticollis-hep-bundle',      'Unbranded Right Torticollis HEP',                      'guides/torticollis-hep-right-unbranded.pdf',         4),
  ('gm-side-sitting',                 'gross-motor-playbook',        'Gross Motor Playbook - Side Sitting',                  'guides/gross-motor-side-sitting.pdf',                1),
  ('gm-supported-standing',           'gross-motor-playbook',        'Gross Motor Playbook - Supported Standing',            'guides/gross-motor-supported-standing.pdf',          2),
  ('gm-bundle-side-sitting',          'gross-motor-playbook-bundle', 'Gross Motor Playbook - Side Sitting',                  'guides/gross-motor-side-sitting.pdf',                1),
  ('gm-bundle-supported-standing',    'gross-motor-playbook-bundle', 'Gross Motor Playbook - Supported Standing',            'guides/gross-motor-supported-standing.pdf',          2),
  ('gm-unbranded-side-sitting',       'gross-motor-playbook-bundle', 'Unbranded Gross Motor Playbook - Side Sitting',        'guides/gross-motor-side-sitting-unbranded.pdf',      3),
  ('gm-unbranded-supported-standing', 'gross-motor-playbook-bundle', 'Unbranded Gross Motor Playbook - Supported Standing',  'guides/gross-motor-supported-standing-unbranded.pdf',4)
ON CONFLICT(id) DO UPDATE SET
  product_id = excluded.product_id,
  label = excluded.label,
  r2_key = excluded.r2_key,
  sort_order = excluded.sort_order;
