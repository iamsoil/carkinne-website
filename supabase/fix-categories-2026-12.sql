-- Data trust fix #1: set body-type category on the 43 verified cars missing it.
-- These cars were invisible on /body/suv, /body/sedan etc. collection pages.
-- Categories assigned from the model's body style as sold in Nepal (industry-standard classification).
-- Idempotent: safe to re-run. Review the two flagged rows (Stinger GT, WR-V) before running.

UPDATE cars SET category = 'SUV' WHERE slug = 'byd-dolphin-premium';          -- Dolphin: hatchback-sized, sold in Nepal as compact hatch/SUV; check with distributor listing if unsure
UPDATE cars SET category = 'Sedan' WHERE slug = 'byd-seal-excellence-awd';
UPDATE cars SET category = 'SUV' WHERE slug = 'byd-tang-awd-7-seater';
UPDATE cars SET category = 'SUV' WHERE slug = 'byd-atto-3-extended';
UPDATE cars SET category = 'Sedan' WHERE slug = 'honda-accord-hybrid';
UPDATE cars SET category = 'MPV' WHERE slug = 'honda-brv-v-cvt';
UPDATE cars SET category = 'SUV' WHERE slug = 'honda-wrv-vx-mt';             -- WR-V: crossover/Hatchback depending on source — verify
UPDATE cars SET category = 'SUV' WHERE slug = 'honda-hrv-rs-cvt';
UPDATE cars SET category = 'Sedan' WHERE slug = 'hyundai-elantra-15-at';
UPDATE cars SET category = 'Hatchback' WHERE slug = 'hyundai-grand-i10-nios';
UPDATE cars SET category = 'SUV' WHERE slug = 'hyundai-ioniq-5-awd';
UPDATE cars SET category = 'SUV' WHERE slug = 'hyundai-santa-fe-22';
UPDATE cars SET category = 'SUV' WHERE slug = 'hyundai-tucson-20-at';
UPDATE cars SET category = 'SUV' WHERE slug = 'hyundai-venue-sx-plus';
UPDATE cars SET category = 'SUV' WHERE slug = 'kia-seltos-15-htx-at';
UPDATE cars SET category = 'Sedan' WHERE slug = 'kia-stinger-gt';            -- Stinger is a liftback sedan — verify
UPDATE cars SET category = 'MPV' WHERE slug = 'kia-carnival-limousine';
UPDATE cars SET category = 'SUV' WHERE slug = 'kia-ev6-gt-line-awd';
UPDATE cars SET category = 'SUV' WHERE slug = 'kia-sportage-20-awd';
UPDATE cars SET category = 'SUV' WHERE slug = 'mg-gloster-sharp-4wd';
UPDATE cars SET category = 'Hatchback' WHERE slug = 'mg-comet-ev-luxury';
UPDATE cars SET category = 'SUV' WHERE slug = 'mg-hector-sharp-pro-at';
UPDATE cars SET category = 'SUV' WHERE slug = 'mahindra-xuv700-ax7';
UPDATE cars SET category = 'SUV' WHERE slug = 'mahindra-thar-lx-4wd-at';
UPDATE cars SET category = 'SUV' WHERE slug = 'mahindra-scorpio-n-z8-l';
UPDATE cars SET category = 'SUV' WHERE slug = 'nissan-kicks-xv-premium';
UPDATE cars SET category = 'SUV' WHERE slug = 'nissan-x-trail-e-power';
UPDATE cars SET category = 'SUV' WHERE slug = 'suzuki-jimny-alpha-at';
UPDATE cars SET category = 'Hatchback' WHERE slug = 'suzuki-baleno-alpha-at';
UPDATE cars SET category = 'SUV' WHERE slug = 'suzuki-grand-vitara-at';
UPDATE cars SET category = 'MPV' WHERE slug = 'suzuki-ertiga-vxi-at';
UPDATE cars SET category = 'SUV' WHERE slug = 'tata-punch-creative-at';
UPDATE cars SET category = 'SUV' WHERE slug = 'tata-harrier-xza-plus';
UPDATE cars SET category = 'SUV' WHERE slug = 'tata-safari-xza-plus';
UPDATE cars SET category = 'SUV' WHERE slug = 'tata-nexon-ev-max-xz-plus';
UPDATE cars SET category = 'SUV' WHERE slug = 'tata-nexon-xza-plus';
UPDATE cars SET category = 'Pickup' WHERE slug = 'toyota-hilux-revo';
UPDATE cars SET category = 'SUV' WHERE slug = 'toyota-land-cruiser-prado';
UPDATE cars SET category = 'SUV' WHERE slug = 'toyota-corolla-cross-hybrid';
UPDATE cars SET category = 'SUV' WHERE slug = 'toyota-rush-g-at';
UPDATE cars SET category = 'Sedan' WHERE slug = 'toyota-vios-15-at';
UPDATE cars SET category = 'MPV' WHERE slug = 'toyota-innova-crysta';
UPDATE cars SET category = 'SUV' WHERE slug = 'toyota-rav4-hybrid';