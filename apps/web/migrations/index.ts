import * as migration_20261014_230157_phase1_roles_access from './20261014_230157_phase1_roles_access';
import * as migration_20261015_021957_phase2_videos_categories from './20261015_021957_phase2_videos_categories';
import * as migration_20261015_024602_phase3_programs_audience from './20261015_024602_phase3_programs_audience';
import * as migration_20261015_042145_phase4_pages_home_blocks from './20261015_042145_phase4_pages_home_blocks';
import * as migration_20261015_084042_page_foundation_drafts from './20261015_084042_page_foundation_drafts';
import * as migration_20261020_100759 from './20261020_100759';
import * as migration_20261110_183000_add_navigation_global from './20261110_183000_add_navigation_global';
import * as migration_20261111_213000_fix_roles_permissions from './20261111_213000_fix_roles_permissions';
import * as migration_20261125_075032_layout_options from './20261125_075032_layout_options';
import * as migration_20261126_082953_flexible_sections from './20261126_082953_flexible_sections';
import * as migration_20261126_095530_colour_scheme_and_section_backgrounds from './20261126_095530_colour_scheme_and_section_backgrounds';
import * as migration_20261215_210512_redesign_sections_and_dividers from './20261215_210512_redesign_sections_and_dividers';
import * as migration_20261216_100620_footer_global_and_inline_lexical from './20261216_100620_footer_global_and_inline_lexical';
import * as migration_20261218_124228_about_page_global from './20261218_124228_about_page_global';
import * as migration_20261218_140252_home_page_global from './20261218_140252_home_page_global';
import * as migration_20261218_185753_schools_page_and_text_options from './20261218_185753_schools_page_and_text_options';
import * as migration_20261218_220626_schools_organisations_button from './20261218_220626_schools_organisations_button';
import * as migration_20261218_224523_faqs_page from './20261218_224523_faqs_page';
import * as migration_20261218_230140_home_all_faqs_button from './20261218_230140_home_all_faqs_button';
import * as migration_20261219_204200_pricing_page from './20261219_204200_pricing_page';
import * as migration_20261221_153659_learning_library from './20261221_153659_learning_library';
import * as migration_20261229_020100_email_broadcasts_and_preferences from './20261229_020100_email_broadcasts_and_preferences';
import * as migration_20261230_124151_add_broadcast_banners_and_policy from './20261230_124151_add_broadcast_banners_and_policy';
import * as migration_20261231_030313_learner_home from './20261231_030313_learner_home';
import * as migration_20261231_032744_enquiry_pages from './20261231_032744_enquiry_pages';
import * as migration_20261231_035508_enquiry_whatsapp_and_wording from './20261231_035508_enquiry_whatsapp_and_wording';
import * as migration_20261231_052043_sdg_series from './20261231_052043_sdg_series';
import * as migration_20261231_060725_subject_topics from './20261231_060725_subject_topics';
import * as migration_20261231_161616_goal_questions from './20261231_161616_goal_questions';

export const migrations = [
  {
    up: migration_20261014_230157_phase1_roles_access.up,
    down: migration_20261014_230157_phase1_roles_access.down,
    name: '20261014_230157_phase1_roles_access',
  },
  {
    up: migration_20261015_021957_phase2_videos_categories.up,
    down: migration_20261015_021957_phase2_videos_categories.down,
    name: '20261015_021957_phase2_videos_categories',
  },
  {
    up: migration_20261015_024602_phase3_programs_audience.up,
    down: migration_20261015_024602_phase3_programs_audience.down,
    name: '20261015_024602_phase3_programs_audience',
  },
  {
    up: migration_20261015_042145_phase4_pages_home_blocks.up,
    down: migration_20261015_042145_phase4_pages_home_blocks.down,
    name: '20261015_042145_phase4_pages_home_blocks',
  },
  {
    up: migration_20261015_084042_page_foundation_drafts.up,
    down: migration_20261015_084042_page_foundation_drafts.down,
    name: '20261015_084042_page_foundation_drafts',
  },
  {
    up: migration_20261020_100759.up,
    down: migration_20261020_100759.down,
    name: '20261020_100759',
  },
  {
    up: migration_20261110_183000_add_navigation_global.up,
    down: migration_20261110_183000_add_navigation_global.down,
    name: '20261110_183000_add_navigation_global',
  },
  {
    up: migration_20261111_213000_fix_roles_permissions.up,
    down: migration_20261111_213000_fix_roles_permissions.down,
    name: '20261111_213000_fix_roles_permissions',
  },
  {
    up: migration_20261125_075032_layout_options.up,
    down: migration_20261125_075032_layout_options.down,
    name: '20261125_075032_layout_options',
  },
  {
    up: migration_20261126_082953_flexible_sections.up,
    down: migration_20261126_082953_flexible_sections.down,
    name: '20261126_082953_flexible_sections',
  },
  {
    up: migration_20261126_095530_colour_scheme_and_section_backgrounds.up,
    down: migration_20261126_095530_colour_scheme_and_section_backgrounds.down,
    name: '20261126_095530_colour_scheme_and_section_backgrounds',
  },
  {
    up: migration_20261215_210512_redesign_sections_and_dividers.up,
    down: migration_20261215_210512_redesign_sections_and_dividers.down,
    name: '20261215_210512_redesign_sections_and_dividers',
  },
  {
    up: migration_20261216_100620_footer_global_and_inline_lexical.up,
    down: migration_20261216_100620_footer_global_and_inline_lexical.down,
    name: '20261216_100620_footer_global_and_inline_lexical',
  },
  {
    up: migration_20261218_124228_about_page_global.up,
    down: migration_20261218_124228_about_page_global.down,
    name: '20261218_124228_about_page_global',
  },
  {
    up: migration_20261218_140252_home_page_global.up,
    down: migration_20261218_140252_home_page_global.down,
    name: '20261218_140252_home_page_global',
  },
  {
    up: migration_20261218_185753_schools_page_and_text_options.up,
    down: migration_20261218_185753_schools_page_and_text_options.down,
    name: '20261218_185753_schools_page_and_text_options',
  },
  {
    up: migration_20261218_220626_schools_organisations_button.up,
    down: migration_20261218_220626_schools_organisations_button.down,
    name: '20261218_220626_schools_organisations_button',
  },
  {
    up: migration_20261218_224523_faqs_page.up,
    down: migration_20261218_224523_faqs_page.down,
    name: '20261218_224523_faqs_page',
  },
  {
    up: migration_20261218_230140_home_all_faqs_button.up,
    down: migration_20261218_230140_home_all_faqs_button.down,
    name: '20261218_230140_home_all_faqs_button',
  },
  {
    up: migration_20261219_204200_pricing_page.up,
    down: migration_20261219_204200_pricing_page.down,
    name: '20261219_204200_pricing_page',
  },
  {
    up: migration_20261221_153659_learning_library.up,
    down: migration_20261221_153659_learning_library.down,
    name: '20261221_153659_learning_library',
  },
  {
    up: migration_20261229_020100_email_broadcasts_and_preferences.up,
    down: migration_20261229_020100_email_broadcasts_and_preferences.down,
    name: '20261229_020100_email_broadcasts_and_preferences',
  },
  {
    up: migration_20261230_124151_add_broadcast_banners_and_policy.up,
    down: migration_20261230_124151_add_broadcast_banners_and_policy.down,
    name: '20261230_124151_add_broadcast_banners_and_policy',
  },
  {
    up: migration_20261231_030313_learner_home.up,
    down: migration_20261231_030313_learner_home.down,
    name: '20261231_030313_learner_home',
  },
  {
    up: migration_20261231_032744_enquiry_pages.up,
    down: migration_20261231_032744_enquiry_pages.down,
    name: '20261231_032744_enquiry_pages',
  },
  {
    up: migration_20261231_035508_enquiry_whatsapp_and_wording.up,
    down: migration_20261231_035508_enquiry_whatsapp_and_wording.down,
    name: '20261231_035508_enquiry_whatsapp_and_wording',
  },
  {
    up: migration_20261231_052043_sdg_series.up,
    down: migration_20261231_052043_sdg_series.down,
    name: '20261231_052043_sdg_series',
  },
  {
    up: migration_20261231_060725_subject_topics.up,
    down: migration_20261231_060725_subject_topics.down,
    name: '20261231_060725_subject_topics',
  },
  {
    up: migration_20261231_161616_goal_questions.up,
    down: migration_20261231_161616_goal_questions.down,
    name: '20261231_161616_goal_questions'
  },
];
