import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_hero_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_hero_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_text_media_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_text_media_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_featured_video_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_featured_video_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_video_row_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_video_row_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_announcements_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_announcements_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_programs_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_programs_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_faq_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_faq_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_testimonials_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_logo_strip_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_logo_strip_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_schools_partners_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_schools_partners_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_newsletter_cta_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_newsletter_cta_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_contact_form_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_contact_form_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_coming_soon_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_coming_soon_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_cta_banner_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_cta_banner_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_marquee_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_pages_blocks_marquee_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_marquee_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_marquee_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_marquee_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_marquee_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_pages_blocks_marquee_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_pages_blocks_marquee_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_pages_blocks_marquee_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_pages_blocks_marquee_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_pages_blocks_marquee_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_cards_tone" AS ENUM('sky', 'yellow', 'green', 'coral', 'lilac');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_pages_blocks_steps_grid_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_items_tone" AS ENUM('paper', 'yellow', 'orange', 'mint');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_layout_direction" AS ENUM('side-by-side', 'stacked');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_pages_blocks_subjects_list_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_cards_tone" AS ENUM('sky', 'yellow', 'coral', 'green', 'lilac');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_cards_mascot_asset" AS ENUM('/mascots/damy.png', '/mascots/ayo.png', '/mascots/keny.png', '/mascots/nini.png', '/mascots/taiwo.png');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_pages_blocks_mascot_grid_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_pages_blocks_pathway_cards_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_cards_tone" AS ENUM('paper', 'sky', 'yellow');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_pages_blocks_pricing_cards_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_text_media_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_text_media_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_featured_video_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_featured_video_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_video_row_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_video_row_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_announcements_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_announcements_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_programs_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_programs_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_faq_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_logo_strip_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_logo_strip_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_schools_partners_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_schools_partners_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_newsletter_cta_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_newsletter_cta_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_contact_form_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_contact_form_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_coming_soon_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_coming_soon_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_banner_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_banner_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__pages_v_blocks_marquee_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_cards_tone" AS ENUM('sky', 'yellow', 'green', 'coral', 'lilac');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__pages_v_blocks_steps_grid_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_items_tone" AS ENUM('paper', 'yellow', 'orange', 'mint');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_layout_direction" AS ENUM('side-by-side', 'stacked');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__pages_v_blocks_subjects_list_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_cards_tone" AS ENUM('sky', 'yellow', 'coral', 'green', 'lilac');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_cards_mascot_asset" AS ENUM('/mascots/damy.png', '/mascots/ayo.png', '/mascots/keny.png', '/mascots/nini.png', '/mascots/taiwo.png');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__pages_v_blocks_mascot_grid_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__pages_v_blocks_pathway_cards_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_cards_tone" AS ENUM('paper', 'sky', 'yellow');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__pages_v_blocks_pricing_cards_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_home_blocks_hero_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_hero_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_rich_text_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_rich_text_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_text_media_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_text_media_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_featured_video_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_featured_video_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_video_row_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_video_row_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_announcements_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_announcements_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_programs_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_programs_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_faq_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_faq_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_testimonials_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_testimonials_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_logo_strip_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_logo_strip_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_schools_partners_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_schools_partners_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_newsletter_cta_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_newsletter_cta_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_contact_form_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_contact_form_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_coming_soon_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_coming_soon_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_cta_banner_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_cta_banner_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_marquee_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_home_blocks_marquee_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_marquee_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_marquee_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_marquee_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_marquee_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_home_blocks_marquee_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_home_blocks_marquee_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_home_blocks_marquee_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_home_blocks_marquee_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_home_blocks_marquee_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_cards_tone" AS ENUM('sky', 'yellow', 'green', 'coral', 'lilac');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_home_blocks_steps_grid_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_items_tone" AS ENUM('paper', 'yellow', 'orange', 'mint');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_layout_direction" AS ENUM('side-by-side', 'stacked');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_home_blocks_subjects_list_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_cards_tone" AS ENUM('sky', 'yellow', 'coral', 'green', 'lilac');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_cards_mascot_asset" AS ENUM('/mascots/damy.png', '/mascots/ayo.png', '/mascots/keny.png', '/mascots/nini.png', '/mascots/taiwo.png');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_home_blocks_mascot_grid_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_home_blocks_pathway_cards_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_cards_tone" AS ENUM('paper', 'sky', 'yellow');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum_home_blocks_pricing_cards_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__home_v_blocks_hero_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_hero_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_rich_text_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_rich_text_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_text_media_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_text_media_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_featured_video_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_featured_video_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_video_row_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_video_row_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_announcements_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_announcements_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_programs_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_programs_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_faq_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_faq_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_testimonials_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_testimonials_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_logo_strip_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_logo_strip_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_schools_partners_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_schools_partners_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_newsletter_cta_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_newsletter_cta_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_contact_form_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_contact_form_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_coming_soon_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_coming_soon_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_cta_banner_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_cta_banner_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__home_v_blocks_marquee_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_cards_tone" AS ENUM('sky', 'yellow', 'green', 'coral', 'lilac');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__home_v_blocks_steps_grid_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_items_tone" AS ENUM('paper', 'yellow', 'orange', 'mint');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_layout_direction" AS ENUM('side-by-side', 'stacked');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__home_v_blocks_subjects_list_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_cards_tone" AS ENUM('sky', 'yellow', 'coral', 'green', 'lilac');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_cards_mascot_asset" AS ENUM('/mascots/damy.png', '/mascots/ayo.png', '/mascots/keny.png', '/mascots/nini.png', '/mascots/taiwo.png');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__home_v_blocks_mascot_grid_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__home_v_blocks_pathway_cards_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_cards_tone" AS ENUM('paper', 'sky', 'yellow');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_layout_header_direction" AS ENUM('column', 'row');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_layout_justify_content" AS ENUM('start', 'center', 'end', 'between', 'around', 'evenly');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_layout_align_items" AS ENUM('start', 'center', 'end', 'stretch');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_layout_columns" AS ENUM('1', '2', '3', '4');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_layout_width" AS ENUM('narrow', 'default', 'wide', 'full');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_layout_gap" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_layout_header_spacing" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_layout_padding_top" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_layout_padding_bottom" AS ENUM('none', 'small', 'default', 'large');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_divider_position" AS ENUM('none', 'bottom', 'top');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_divider_colour" AS ENUM('sky', 'paper', 'teal', 'yellow', 'mint', 'ink');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_background_type" AS ENUM('none', 'theme', 'custom', 'image', 'video');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_background_size" AS ENUM('cover', 'contain', 'auto');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_background_position" AS ENUM('center', 'top', 'bottom', 'left', 'right');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_background_repeat" AS ENUM('no-repeat', 'repeat', 'repeat-x', 'repeat-y');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_background_attachment" AS ENUM('scroll', 'fixed');
  CREATE TYPE "public"."enum__home_v_blocks_pricing_cards_background_text_tone" AS ENUM('default', 'light', 'dark');
  CREATE TABLE "pages_blocks_marquee_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_marquee" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"separator" varchar DEFAULT '✳',
  	"layout_width" "enum_pages_blocks_marquee_layout_width",
  	"layout_padding_top" "enum_pages_blocks_marquee_layout_padding_top",
  	"layout_padding_bottom" "enum_pages_blocks_marquee_layout_padding_bottom",
  	"divider_position" "enum_pages_blocks_marquee_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_pages_blocks_marquee_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_pages_blocks_marquee_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_pages_blocks_marquee_background_size" DEFAULT 'cover',
  	"background_position" "enum_pages_blocks_marquee_background_position" DEFAULT 'center',
  	"background_repeat" "enum_pages_blocks_marquee_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_pages_blocks_marquee_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_pages_blocks_marquee_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_steps_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"title" varchar,
  	"description" varchar,
  	"tone" "enum_pages_blocks_steps_grid_cards_tone" DEFAULT 'sky',
  	"link_label" varchar,
  	"link_url" varchar
  );
  
  CREATE TABLE "pages_blocks_steps_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"layout_header_direction" "enum_pages_blocks_steps_grid_layout_header_direction",
  	"layout_justify_content" "enum_pages_blocks_steps_grid_layout_justify_content",
  	"layout_align_items" "enum_pages_blocks_steps_grid_layout_align_items",
  	"layout_columns" "enum_pages_blocks_steps_grid_layout_columns",
  	"layout_width" "enum_pages_blocks_steps_grid_layout_width",
  	"layout_gap" "enum_pages_blocks_steps_grid_layout_gap",
  	"layout_header_spacing" "enum_pages_blocks_steps_grid_layout_header_spacing",
  	"layout_padding_top" "enum_pages_blocks_steps_grid_layout_padding_top",
  	"layout_padding_bottom" "enum_pages_blocks_steps_grid_layout_padding_bottom",
  	"divider_position" "enum_pages_blocks_steps_grid_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_pages_blocks_steps_grid_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_pages_blocks_steps_grid_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_pages_blocks_steps_grid_background_size" DEFAULT 'cover',
  	"background_position" "enum_pages_blocks_steps_grid_background_position" DEFAULT 'center',
  	"background_repeat" "enum_pages_blocks_steps_grid_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_pages_blocks_steps_grid_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_pages_blocks_steps_grid_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_subjects_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"symbol" varchar DEFAULT '+',
  	"tone" "enum_pages_blocks_subjects_list_items_tone" DEFAULT 'paper',
  	"title" varchar,
  	"subtitle" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "pages_blocks_subjects_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"layout_direction" "enum_pages_blocks_subjects_list_layout_direction",
  	"layout_width" "enum_pages_blocks_subjects_list_layout_width",
  	"layout_gap" "enum_pages_blocks_subjects_list_layout_gap",
  	"layout_header_spacing" "enum_pages_blocks_subjects_list_layout_header_spacing",
  	"layout_padding_top" "enum_pages_blocks_subjects_list_layout_padding_top",
  	"layout_padding_bottom" "enum_pages_blocks_subjects_list_layout_padding_bottom",
  	"divider_position" "enum_pages_blocks_subjects_list_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_pages_blocks_subjects_list_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_pages_blocks_subjects_list_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_pages_blocks_subjects_list_background_size" DEFAULT 'cover',
  	"background_position" "enum_pages_blocks_subjects_list_background_position" DEFAULT 'center',
  	"background_repeat" "enum_pages_blocks_subjects_list_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_pages_blocks_subjects_list_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_pages_blocks_subjects_list_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_mascot_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"subject" varchar,
  	"action" varchar,
  	"tone" "enum_pages_blocks_mascot_grid_cards_tone" DEFAULT 'sky',
  	"image_id" integer,
  	"mascot_asset" "enum_pages_blocks_mascot_grid_cards_mascot_asset"
  );
  
  CREATE TABLE "pages_blocks_mascot_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"layout_header_direction" "enum_pages_blocks_mascot_grid_layout_header_direction",
  	"layout_justify_content" "enum_pages_blocks_mascot_grid_layout_justify_content",
  	"layout_align_items" "enum_pages_blocks_mascot_grid_layout_align_items",
  	"layout_columns" "enum_pages_blocks_mascot_grid_layout_columns",
  	"layout_width" "enum_pages_blocks_mascot_grid_layout_width",
  	"layout_gap" "enum_pages_blocks_mascot_grid_layout_gap",
  	"layout_header_spacing" "enum_pages_blocks_mascot_grid_layout_header_spacing",
  	"layout_padding_top" "enum_pages_blocks_mascot_grid_layout_padding_top",
  	"layout_padding_bottom" "enum_pages_blocks_mascot_grid_layout_padding_bottom",
  	"divider_position" "enum_pages_blocks_mascot_grid_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_pages_blocks_mascot_grid_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_pages_blocks_mascot_grid_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_pages_blocks_mascot_grid_background_size" DEFAULT 'cover',
  	"background_position" "enum_pages_blocks_mascot_grid_background_position" DEFAULT 'center',
  	"background_repeat" "enum_pages_blocks_mascot_grid_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_pages_blocks_mascot_grid_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_pages_blocks_mascot_grid_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_pathway_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"cta_label" varchar DEFAULT 'Find your path',
  	"url" varchar
  );
  
  CREATE TABLE "pages_blocks_pathway_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"footnote" varchar,
  	"layout_header_direction" "enum_pages_blocks_pathway_cards_layout_header_direction",
  	"layout_justify_content" "enum_pages_blocks_pathway_cards_layout_justify_content",
  	"layout_align_items" "enum_pages_blocks_pathway_cards_layout_align_items",
  	"layout_columns" "enum_pages_blocks_pathway_cards_layout_columns",
  	"layout_width" "enum_pages_blocks_pathway_cards_layout_width",
  	"layout_gap" "enum_pages_blocks_pathway_cards_layout_gap",
  	"layout_header_spacing" "enum_pages_blocks_pathway_cards_layout_header_spacing",
  	"layout_padding_top" "enum_pages_blocks_pathway_cards_layout_padding_top",
  	"layout_padding_bottom" "enum_pages_blocks_pathway_cards_layout_padding_bottom",
  	"divider_position" "enum_pages_blocks_pathway_cards_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_pages_blocks_pathway_cards_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_pages_blocks_pathway_cards_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_pages_blocks_pathway_cards_background_size" DEFAULT 'cover',
  	"background_position" "enum_pages_blocks_pathway_cards_background_position" DEFAULT 'center',
  	"background_repeat" "enum_pages_blocks_pathway_cards_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_pages_blocks_pathway_cards_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_pages_blocks_pathway_cards_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_pricing_cards_cards_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "pages_blocks_pricing_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"description" varchar,
  	"price_label" varchar,
  	"price_subtext" varchar,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"tone" "enum_pages_blocks_pricing_cards_cards_tone" DEFAULT 'paper'
  );
  
  CREATE TABLE "pages_blocks_pricing_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"footnote" varchar,
  	"layout_header_direction" "enum_pages_blocks_pricing_cards_layout_header_direction",
  	"layout_justify_content" "enum_pages_blocks_pricing_cards_layout_justify_content",
  	"layout_align_items" "enum_pages_blocks_pricing_cards_layout_align_items",
  	"layout_columns" "enum_pages_blocks_pricing_cards_layout_columns",
  	"layout_width" "enum_pages_blocks_pricing_cards_layout_width",
  	"layout_gap" "enum_pages_blocks_pricing_cards_layout_gap",
  	"layout_header_spacing" "enum_pages_blocks_pricing_cards_layout_header_spacing",
  	"layout_padding_top" "enum_pages_blocks_pricing_cards_layout_padding_top",
  	"layout_padding_bottom" "enum_pages_blocks_pricing_cards_layout_padding_bottom",
  	"divider_position" "enum_pages_blocks_pricing_cards_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_pages_blocks_pricing_cards_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_pages_blocks_pricing_cards_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_pages_blocks_pricing_cards_background_size" DEFAULT 'cover',
  	"background_position" "enum_pages_blocks_pricing_cards_background_position" DEFAULT 'center',
  	"background_repeat" "enum_pages_blocks_pricing_cards_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_pages_blocks_pricing_cards_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_pages_blocks_pricing_cards_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_marquee_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_marquee" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"separator" varchar DEFAULT '✳',
  	"layout_width" "enum__pages_v_blocks_marquee_layout_width",
  	"layout_padding_top" "enum__pages_v_blocks_marquee_layout_padding_top",
  	"layout_padding_bottom" "enum__pages_v_blocks_marquee_layout_padding_bottom",
  	"divider_position" "enum__pages_v_blocks_marquee_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__pages_v_blocks_marquee_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__pages_v_blocks_marquee_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__pages_v_blocks_marquee_background_size" DEFAULT 'cover',
  	"background_position" "enum__pages_v_blocks_marquee_background_position" DEFAULT 'center',
  	"background_repeat" "enum__pages_v_blocks_marquee_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__pages_v_blocks_marquee_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__pages_v_blocks_marquee_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_steps_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"title" varchar,
  	"description" varchar,
  	"tone" "enum__pages_v_blocks_steps_grid_cards_tone" DEFAULT 'sky',
  	"link_label" varchar,
  	"link_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_steps_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"layout_header_direction" "enum__pages_v_blocks_steps_grid_layout_header_direction",
  	"layout_justify_content" "enum__pages_v_blocks_steps_grid_layout_justify_content",
  	"layout_align_items" "enum__pages_v_blocks_steps_grid_layout_align_items",
  	"layout_columns" "enum__pages_v_blocks_steps_grid_layout_columns",
  	"layout_width" "enum__pages_v_blocks_steps_grid_layout_width",
  	"layout_gap" "enum__pages_v_blocks_steps_grid_layout_gap",
  	"layout_header_spacing" "enum__pages_v_blocks_steps_grid_layout_header_spacing",
  	"layout_padding_top" "enum__pages_v_blocks_steps_grid_layout_padding_top",
  	"layout_padding_bottom" "enum__pages_v_blocks_steps_grid_layout_padding_bottom",
  	"divider_position" "enum__pages_v_blocks_steps_grid_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__pages_v_blocks_steps_grid_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__pages_v_blocks_steps_grid_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__pages_v_blocks_steps_grid_background_size" DEFAULT 'cover',
  	"background_position" "enum__pages_v_blocks_steps_grid_background_position" DEFAULT 'center',
  	"background_repeat" "enum__pages_v_blocks_steps_grid_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__pages_v_blocks_steps_grid_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__pages_v_blocks_steps_grid_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_subjects_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"symbol" varchar DEFAULT '+',
  	"tone" "enum__pages_v_blocks_subjects_list_items_tone" DEFAULT 'paper',
  	"title" varchar,
  	"subtitle" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_subjects_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"layout_direction" "enum__pages_v_blocks_subjects_list_layout_direction",
  	"layout_width" "enum__pages_v_blocks_subjects_list_layout_width",
  	"layout_gap" "enum__pages_v_blocks_subjects_list_layout_gap",
  	"layout_header_spacing" "enum__pages_v_blocks_subjects_list_layout_header_spacing",
  	"layout_padding_top" "enum__pages_v_blocks_subjects_list_layout_padding_top",
  	"layout_padding_bottom" "enum__pages_v_blocks_subjects_list_layout_padding_bottom",
  	"divider_position" "enum__pages_v_blocks_subjects_list_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__pages_v_blocks_subjects_list_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__pages_v_blocks_subjects_list_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__pages_v_blocks_subjects_list_background_size" DEFAULT 'cover',
  	"background_position" "enum__pages_v_blocks_subjects_list_background_position" DEFAULT 'center',
  	"background_repeat" "enum__pages_v_blocks_subjects_list_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__pages_v_blocks_subjects_list_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__pages_v_blocks_subjects_list_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_mascot_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"subject" varchar,
  	"action" varchar,
  	"tone" "enum__pages_v_blocks_mascot_grid_cards_tone" DEFAULT 'sky',
  	"image_id" integer,
  	"mascot_asset" "enum__pages_v_blocks_mascot_grid_cards_mascot_asset",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_mascot_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"layout_header_direction" "enum__pages_v_blocks_mascot_grid_layout_header_direction",
  	"layout_justify_content" "enum__pages_v_blocks_mascot_grid_layout_justify_content",
  	"layout_align_items" "enum__pages_v_blocks_mascot_grid_layout_align_items",
  	"layout_columns" "enum__pages_v_blocks_mascot_grid_layout_columns",
  	"layout_width" "enum__pages_v_blocks_mascot_grid_layout_width",
  	"layout_gap" "enum__pages_v_blocks_mascot_grid_layout_gap",
  	"layout_header_spacing" "enum__pages_v_blocks_mascot_grid_layout_header_spacing",
  	"layout_padding_top" "enum__pages_v_blocks_mascot_grid_layout_padding_top",
  	"layout_padding_bottom" "enum__pages_v_blocks_mascot_grid_layout_padding_bottom",
  	"divider_position" "enum__pages_v_blocks_mascot_grid_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__pages_v_blocks_mascot_grid_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__pages_v_blocks_mascot_grid_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__pages_v_blocks_mascot_grid_background_size" DEFAULT 'cover',
  	"background_position" "enum__pages_v_blocks_mascot_grid_background_position" DEFAULT 'center',
  	"background_repeat" "enum__pages_v_blocks_mascot_grid_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__pages_v_blocks_mascot_grid_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__pages_v_blocks_mascot_grid_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pathway_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"cta_label" varchar DEFAULT 'Find your path',
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pathway_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"footnote" varchar,
  	"layout_header_direction" "enum__pages_v_blocks_pathway_cards_layout_header_direction",
  	"layout_justify_content" "enum__pages_v_blocks_pathway_cards_layout_justify_content",
  	"layout_align_items" "enum__pages_v_blocks_pathway_cards_layout_align_items",
  	"layout_columns" "enum__pages_v_blocks_pathway_cards_layout_columns",
  	"layout_width" "enum__pages_v_blocks_pathway_cards_layout_width",
  	"layout_gap" "enum__pages_v_blocks_pathway_cards_layout_gap",
  	"layout_header_spacing" "enum__pages_v_blocks_pathway_cards_layout_header_spacing",
  	"layout_padding_top" "enum__pages_v_blocks_pathway_cards_layout_padding_top",
  	"layout_padding_bottom" "enum__pages_v_blocks_pathway_cards_layout_padding_bottom",
  	"divider_position" "enum__pages_v_blocks_pathway_cards_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__pages_v_blocks_pathway_cards_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__pages_v_blocks_pathway_cards_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__pages_v_blocks_pathway_cards_background_size" DEFAULT 'cover',
  	"background_position" "enum__pages_v_blocks_pathway_cards_background_position" DEFAULT 'center',
  	"background_repeat" "enum__pages_v_blocks_pathway_cards_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__pages_v_blocks_pathway_cards_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__pages_v_blocks_pathway_cards_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pricing_cards_cards_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pricing_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"description" varchar,
  	"price_label" varchar,
  	"price_subtext" varchar,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"tone" "enum__pages_v_blocks_pricing_cards_cards_tone" DEFAULT 'paper',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pricing_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"footnote" varchar,
  	"layout_header_direction" "enum__pages_v_blocks_pricing_cards_layout_header_direction",
  	"layout_justify_content" "enum__pages_v_blocks_pricing_cards_layout_justify_content",
  	"layout_align_items" "enum__pages_v_blocks_pricing_cards_layout_align_items",
  	"layout_columns" "enum__pages_v_blocks_pricing_cards_layout_columns",
  	"layout_width" "enum__pages_v_blocks_pricing_cards_layout_width",
  	"layout_gap" "enum__pages_v_blocks_pricing_cards_layout_gap",
  	"layout_header_spacing" "enum__pages_v_blocks_pricing_cards_layout_header_spacing",
  	"layout_padding_top" "enum__pages_v_blocks_pricing_cards_layout_padding_top",
  	"layout_padding_bottom" "enum__pages_v_blocks_pricing_cards_layout_padding_bottom",
  	"divider_position" "enum__pages_v_blocks_pricing_cards_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__pages_v_blocks_pricing_cards_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__pages_v_blocks_pricing_cards_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__pages_v_blocks_pricing_cards_background_size" DEFAULT 'cover',
  	"background_position" "enum__pages_v_blocks_pricing_cards_background_position" DEFAULT 'center',
  	"background_repeat" "enum__pages_v_blocks_pricing_cards_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__pages_v_blocks_pricing_cards_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__pages_v_blocks_pricing_cards_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_marquee_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "home_blocks_marquee" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"separator" varchar DEFAULT '✳',
  	"layout_width" "enum_home_blocks_marquee_layout_width",
  	"layout_padding_top" "enum_home_blocks_marquee_layout_padding_top",
  	"layout_padding_bottom" "enum_home_blocks_marquee_layout_padding_bottom",
  	"divider_position" "enum_home_blocks_marquee_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_home_blocks_marquee_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_home_blocks_marquee_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_home_blocks_marquee_background_size" DEFAULT 'cover',
  	"background_position" "enum_home_blocks_marquee_background_position" DEFAULT 'center',
  	"background_repeat" "enum_home_blocks_marquee_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_home_blocks_marquee_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_home_blocks_marquee_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_steps_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"title" varchar,
  	"description" varchar,
  	"tone" "enum_home_blocks_steps_grid_cards_tone" DEFAULT 'sky',
  	"link_label" varchar,
  	"link_url" varchar
  );
  
  CREATE TABLE "home_blocks_steps_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"layout_header_direction" "enum_home_blocks_steps_grid_layout_header_direction",
  	"layout_justify_content" "enum_home_blocks_steps_grid_layout_justify_content",
  	"layout_align_items" "enum_home_blocks_steps_grid_layout_align_items",
  	"layout_columns" "enum_home_blocks_steps_grid_layout_columns",
  	"layout_width" "enum_home_blocks_steps_grid_layout_width",
  	"layout_gap" "enum_home_blocks_steps_grid_layout_gap",
  	"layout_header_spacing" "enum_home_blocks_steps_grid_layout_header_spacing",
  	"layout_padding_top" "enum_home_blocks_steps_grid_layout_padding_top",
  	"layout_padding_bottom" "enum_home_blocks_steps_grid_layout_padding_bottom",
  	"divider_position" "enum_home_blocks_steps_grid_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_home_blocks_steps_grid_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_home_blocks_steps_grid_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_home_blocks_steps_grid_background_size" DEFAULT 'cover',
  	"background_position" "enum_home_blocks_steps_grid_background_position" DEFAULT 'center',
  	"background_repeat" "enum_home_blocks_steps_grid_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_home_blocks_steps_grid_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_home_blocks_steps_grid_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_subjects_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"symbol" varchar DEFAULT '+',
  	"tone" "enum_home_blocks_subjects_list_items_tone" DEFAULT 'paper',
  	"title" varchar,
  	"subtitle" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "home_blocks_subjects_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"layout_direction" "enum_home_blocks_subjects_list_layout_direction",
  	"layout_width" "enum_home_blocks_subjects_list_layout_width",
  	"layout_gap" "enum_home_blocks_subjects_list_layout_gap",
  	"layout_header_spacing" "enum_home_blocks_subjects_list_layout_header_spacing",
  	"layout_padding_top" "enum_home_blocks_subjects_list_layout_padding_top",
  	"layout_padding_bottom" "enum_home_blocks_subjects_list_layout_padding_bottom",
  	"divider_position" "enum_home_blocks_subjects_list_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_home_blocks_subjects_list_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_home_blocks_subjects_list_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_home_blocks_subjects_list_background_size" DEFAULT 'cover',
  	"background_position" "enum_home_blocks_subjects_list_background_position" DEFAULT 'center',
  	"background_repeat" "enum_home_blocks_subjects_list_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_home_blocks_subjects_list_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_home_blocks_subjects_list_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_mascot_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"subject" varchar,
  	"action" varchar,
  	"tone" "enum_home_blocks_mascot_grid_cards_tone" DEFAULT 'sky',
  	"image_id" integer,
  	"mascot_asset" "enum_home_blocks_mascot_grid_cards_mascot_asset"
  );
  
  CREATE TABLE "home_blocks_mascot_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"layout_header_direction" "enum_home_blocks_mascot_grid_layout_header_direction",
  	"layout_justify_content" "enum_home_blocks_mascot_grid_layout_justify_content",
  	"layout_align_items" "enum_home_blocks_mascot_grid_layout_align_items",
  	"layout_columns" "enum_home_blocks_mascot_grid_layout_columns",
  	"layout_width" "enum_home_blocks_mascot_grid_layout_width",
  	"layout_gap" "enum_home_blocks_mascot_grid_layout_gap",
  	"layout_header_spacing" "enum_home_blocks_mascot_grid_layout_header_spacing",
  	"layout_padding_top" "enum_home_blocks_mascot_grid_layout_padding_top",
  	"layout_padding_bottom" "enum_home_blocks_mascot_grid_layout_padding_bottom",
  	"divider_position" "enum_home_blocks_mascot_grid_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_home_blocks_mascot_grid_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_home_blocks_mascot_grid_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_home_blocks_mascot_grid_background_size" DEFAULT 'cover',
  	"background_position" "enum_home_blocks_mascot_grid_background_position" DEFAULT 'center',
  	"background_repeat" "enum_home_blocks_mascot_grid_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_home_blocks_mascot_grid_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_home_blocks_mascot_grid_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_pathway_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"cta_label" varchar DEFAULT 'Find your path',
  	"url" varchar
  );
  
  CREATE TABLE "home_blocks_pathway_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"footnote" varchar,
  	"layout_header_direction" "enum_home_blocks_pathway_cards_layout_header_direction",
  	"layout_justify_content" "enum_home_blocks_pathway_cards_layout_justify_content",
  	"layout_align_items" "enum_home_blocks_pathway_cards_layout_align_items",
  	"layout_columns" "enum_home_blocks_pathway_cards_layout_columns",
  	"layout_width" "enum_home_blocks_pathway_cards_layout_width",
  	"layout_gap" "enum_home_blocks_pathway_cards_layout_gap",
  	"layout_header_spacing" "enum_home_blocks_pathway_cards_layout_header_spacing",
  	"layout_padding_top" "enum_home_blocks_pathway_cards_layout_padding_top",
  	"layout_padding_bottom" "enum_home_blocks_pathway_cards_layout_padding_bottom",
  	"divider_position" "enum_home_blocks_pathway_cards_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_home_blocks_pathway_cards_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_home_blocks_pathway_cards_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_home_blocks_pathway_cards_background_size" DEFAULT 'cover',
  	"background_position" "enum_home_blocks_pathway_cards_background_position" DEFAULT 'center',
  	"background_repeat" "enum_home_blocks_pathway_cards_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_home_blocks_pathway_cards_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_home_blocks_pathway_cards_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "home_blocks_pricing_cards_cards_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "home_blocks_pricing_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"description" varchar,
  	"price_label" varchar,
  	"price_subtext" varchar,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"tone" "enum_home_blocks_pricing_cards_cards_tone" DEFAULT 'paper'
  );
  
  CREATE TABLE "home_blocks_pricing_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"footnote" varchar,
  	"layout_header_direction" "enum_home_blocks_pricing_cards_layout_header_direction",
  	"layout_justify_content" "enum_home_blocks_pricing_cards_layout_justify_content",
  	"layout_align_items" "enum_home_blocks_pricing_cards_layout_align_items",
  	"layout_columns" "enum_home_blocks_pricing_cards_layout_columns",
  	"layout_width" "enum_home_blocks_pricing_cards_layout_width",
  	"layout_gap" "enum_home_blocks_pricing_cards_layout_gap",
  	"layout_header_spacing" "enum_home_blocks_pricing_cards_layout_header_spacing",
  	"layout_padding_top" "enum_home_blocks_pricing_cards_layout_padding_top",
  	"layout_padding_bottom" "enum_home_blocks_pricing_cards_layout_padding_bottom",
  	"divider_position" "enum_home_blocks_pricing_cards_divider_position" DEFAULT 'none',
  	"divider_colour" "enum_home_blocks_pricing_cards_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum_home_blocks_pricing_cards_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum_home_blocks_pricing_cards_background_size" DEFAULT 'cover',
  	"background_position" "enum_home_blocks_pricing_cards_background_position" DEFAULT 'center',
  	"background_repeat" "enum_home_blocks_pricing_cards_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum_home_blocks_pricing_cards_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum_home_blocks_pricing_cards_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_marquee_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_marquee" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"separator" varchar DEFAULT '✳',
  	"layout_width" "enum__home_v_blocks_marquee_layout_width",
  	"layout_padding_top" "enum__home_v_blocks_marquee_layout_padding_top",
  	"layout_padding_bottom" "enum__home_v_blocks_marquee_layout_padding_bottom",
  	"divider_position" "enum__home_v_blocks_marquee_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__home_v_blocks_marquee_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__home_v_blocks_marquee_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__home_v_blocks_marquee_background_size" DEFAULT 'cover',
  	"background_position" "enum__home_v_blocks_marquee_background_position" DEFAULT 'center',
  	"background_repeat" "enum__home_v_blocks_marquee_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__home_v_blocks_marquee_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__home_v_blocks_marquee_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_steps_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"title" varchar,
  	"description" varchar,
  	"tone" "enum__home_v_blocks_steps_grid_cards_tone" DEFAULT 'sky',
  	"link_label" varchar,
  	"link_url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_steps_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"layout_header_direction" "enum__home_v_blocks_steps_grid_layout_header_direction",
  	"layout_justify_content" "enum__home_v_blocks_steps_grid_layout_justify_content",
  	"layout_align_items" "enum__home_v_blocks_steps_grid_layout_align_items",
  	"layout_columns" "enum__home_v_blocks_steps_grid_layout_columns",
  	"layout_width" "enum__home_v_blocks_steps_grid_layout_width",
  	"layout_gap" "enum__home_v_blocks_steps_grid_layout_gap",
  	"layout_header_spacing" "enum__home_v_blocks_steps_grid_layout_header_spacing",
  	"layout_padding_top" "enum__home_v_blocks_steps_grid_layout_padding_top",
  	"layout_padding_bottom" "enum__home_v_blocks_steps_grid_layout_padding_bottom",
  	"divider_position" "enum__home_v_blocks_steps_grid_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__home_v_blocks_steps_grid_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__home_v_blocks_steps_grid_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__home_v_blocks_steps_grid_background_size" DEFAULT 'cover',
  	"background_position" "enum__home_v_blocks_steps_grid_background_position" DEFAULT 'center',
  	"background_repeat" "enum__home_v_blocks_steps_grid_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__home_v_blocks_steps_grid_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__home_v_blocks_steps_grid_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_subjects_list_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"symbol" varchar DEFAULT '+',
  	"tone" "enum__home_v_blocks_subjects_list_items_tone" DEFAULT 'paper',
  	"title" varchar,
  	"subtitle" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_subjects_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"layout_direction" "enum__home_v_blocks_subjects_list_layout_direction",
  	"layout_width" "enum__home_v_blocks_subjects_list_layout_width",
  	"layout_gap" "enum__home_v_blocks_subjects_list_layout_gap",
  	"layout_header_spacing" "enum__home_v_blocks_subjects_list_layout_header_spacing",
  	"layout_padding_top" "enum__home_v_blocks_subjects_list_layout_padding_top",
  	"layout_padding_bottom" "enum__home_v_blocks_subjects_list_layout_padding_bottom",
  	"divider_position" "enum__home_v_blocks_subjects_list_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__home_v_blocks_subjects_list_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__home_v_blocks_subjects_list_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__home_v_blocks_subjects_list_background_size" DEFAULT 'cover',
  	"background_position" "enum__home_v_blocks_subjects_list_background_position" DEFAULT 'center',
  	"background_repeat" "enum__home_v_blocks_subjects_list_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__home_v_blocks_subjects_list_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__home_v_blocks_subjects_list_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_mascot_grid_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"subject" varchar,
  	"action" varchar,
  	"tone" "enum__home_v_blocks_mascot_grid_cards_tone" DEFAULT 'sky',
  	"image_id" integer,
  	"mascot_asset" "enum__home_v_blocks_mascot_grid_cards_mascot_asset",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_mascot_grid" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"layout_header_direction" "enum__home_v_blocks_mascot_grid_layout_header_direction",
  	"layout_justify_content" "enum__home_v_blocks_mascot_grid_layout_justify_content",
  	"layout_align_items" "enum__home_v_blocks_mascot_grid_layout_align_items",
  	"layout_columns" "enum__home_v_blocks_mascot_grid_layout_columns",
  	"layout_width" "enum__home_v_blocks_mascot_grid_layout_width",
  	"layout_gap" "enum__home_v_blocks_mascot_grid_layout_gap",
  	"layout_header_spacing" "enum__home_v_blocks_mascot_grid_layout_header_spacing",
  	"layout_padding_top" "enum__home_v_blocks_mascot_grid_layout_padding_top",
  	"layout_padding_bottom" "enum__home_v_blocks_mascot_grid_layout_padding_bottom",
  	"divider_position" "enum__home_v_blocks_mascot_grid_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__home_v_blocks_mascot_grid_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__home_v_blocks_mascot_grid_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__home_v_blocks_mascot_grid_background_size" DEFAULT 'cover',
  	"background_position" "enum__home_v_blocks_mascot_grid_background_position" DEFAULT 'center',
  	"background_repeat" "enum__home_v_blocks_mascot_grid_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__home_v_blocks_mascot_grid_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__home_v_blocks_mascot_grid_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_pathway_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"description" varchar,
  	"cta_label" varchar DEFAULT 'Find your path',
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_pathway_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"footnote" varchar,
  	"layout_header_direction" "enum__home_v_blocks_pathway_cards_layout_header_direction",
  	"layout_justify_content" "enum__home_v_blocks_pathway_cards_layout_justify_content",
  	"layout_align_items" "enum__home_v_blocks_pathway_cards_layout_align_items",
  	"layout_columns" "enum__home_v_blocks_pathway_cards_layout_columns",
  	"layout_width" "enum__home_v_blocks_pathway_cards_layout_width",
  	"layout_gap" "enum__home_v_blocks_pathway_cards_layout_gap",
  	"layout_header_spacing" "enum__home_v_blocks_pathway_cards_layout_header_spacing",
  	"layout_padding_top" "enum__home_v_blocks_pathway_cards_layout_padding_top",
  	"layout_padding_bottom" "enum__home_v_blocks_pathway_cards_layout_padding_bottom",
  	"divider_position" "enum__home_v_blocks_pathway_cards_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__home_v_blocks_pathway_cards_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__home_v_blocks_pathway_cards_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__home_v_blocks_pathway_cards_background_size" DEFAULT 'cover',
  	"background_position" "enum__home_v_blocks_pathway_cards_background_position" DEFAULT 'center',
  	"background_repeat" "enum__home_v_blocks_pathway_cards_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__home_v_blocks_pathway_cards_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__home_v_blocks_pathway_cards_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_home_v_blocks_pricing_cards_cards_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_pricing_cards_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"title" varchar,
  	"description" varchar,
  	"price_label" varchar,
  	"price_subtext" varchar,
  	"cta_label" varchar,
  	"cta_url" varchar,
  	"tone" "enum__home_v_blocks_pricing_cards_cards_tone" DEFAULT 'paper',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_blocks_pricing_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"description" varchar,
  	"footnote" varchar,
  	"layout_header_direction" "enum__home_v_blocks_pricing_cards_layout_header_direction",
  	"layout_justify_content" "enum__home_v_blocks_pricing_cards_layout_justify_content",
  	"layout_align_items" "enum__home_v_blocks_pricing_cards_layout_align_items",
  	"layout_columns" "enum__home_v_blocks_pricing_cards_layout_columns",
  	"layout_width" "enum__home_v_blocks_pricing_cards_layout_width",
  	"layout_gap" "enum__home_v_blocks_pricing_cards_layout_gap",
  	"layout_header_spacing" "enum__home_v_blocks_pricing_cards_layout_header_spacing",
  	"layout_padding_top" "enum__home_v_blocks_pricing_cards_layout_padding_top",
  	"layout_padding_bottom" "enum__home_v_blocks_pricing_cards_layout_padding_bottom",
  	"divider_position" "enum__home_v_blocks_pricing_cards_divider_position" DEFAULT 'none',
  	"divider_colour" "enum__home_v_blocks_pricing_cards_divider_colour" DEFAULT 'sky',
  	"divider_flip" boolean DEFAULT false,
  	"background_type" "enum__home_v_blocks_pricing_cards_background_type" DEFAULT 'none',
  	"background_theme_color" varchar,
  	"background_custom_color" varchar,
  	"background_image_id" integer,
  	"background_video_id" integer,
  	"background_poster_image_id" integer,
  	"background_size" "enum__home_v_blocks_pricing_cards_background_size" DEFAULT 'cover',
  	"background_position" "enum__home_v_blocks_pricing_cards_background_position" DEFAULT 'center',
  	"background_repeat" "enum__home_v_blocks_pricing_cards_background_repeat" DEFAULT 'no-repeat',
  	"background_attachment" "enum__home_v_blocks_pricing_cards_background_attachment" DEFAULT 'scroll',
  	"background_overlay_enabled" boolean DEFAULT false,
  	"background_overlay_color" varchar DEFAULT '#18392d',
  	"background_overlay_opacity" numeric DEFAULT 40,
  	"background_gradient_overlay" "bg_grad_overlay" DEFAULT 'none',
  	"background_text_tone" "enum__home_v_blocks_pricing_cards_background_text_tone" DEFAULT 'default',
  	"background_text_color" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  -- allow-destructive: recreate layout_header_direction enum without 'responsive' (existing 'responsive' values mapped to 'row')
  ALTER TABLE "pages_blocks_video_row" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum_pages_blocks_video_row_layout_header_direction";
  CREATE TYPE "public"."enum_pages_blocks_video_row_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "pages_blocks_video_row" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum_pages_blocks_video_row_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum_pages_blocks_video_row_layout_header_direction";
  ALTER TABLE "pages_blocks_programs" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum_pages_blocks_programs_layout_header_direction";
  CREATE TYPE "public"."enum_pages_blocks_programs_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "pages_blocks_programs" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum_pages_blocks_programs_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum_pages_blocks_programs_layout_header_direction";
  ALTER TABLE "pages_blocks_testimonials" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum_pages_blocks_testimonials_layout_header_direction";
  CREATE TYPE "public"."enum_pages_blocks_testimonials_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "pages_blocks_testimonials" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum_pages_blocks_testimonials_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum_pages_blocks_testimonials_layout_header_direction";
  ALTER TABLE "pages_blocks_logo_strip" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum_pages_blocks_logo_strip_layout_header_direction";
  CREATE TYPE "public"."enum_pages_blocks_logo_strip_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "pages_blocks_logo_strip" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum_pages_blocks_logo_strip_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum_pages_blocks_logo_strip_layout_header_direction";
  ALTER TABLE "_pages_v_blocks_video_row" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum__pages_v_blocks_video_row_layout_header_direction";
  CREATE TYPE "public"."enum__pages_v_blocks_video_row_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "_pages_v_blocks_video_row" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum__pages_v_blocks_video_row_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum__pages_v_blocks_video_row_layout_header_direction";
  ALTER TABLE "_pages_v_blocks_programs" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum__pages_v_blocks_programs_layout_header_direction";
  CREATE TYPE "public"."enum__pages_v_blocks_programs_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "_pages_v_blocks_programs" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum__pages_v_blocks_programs_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum__pages_v_blocks_programs_layout_header_direction";
  ALTER TABLE "_pages_v_blocks_testimonials" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_layout_header_direction";
  CREATE TYPE "public"."enum__pages_v_blocks_testimonials_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "_pages_v_blocks_testimonials" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum__pages_v_blocks_testimonials_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum__pages_v_blocks_testimonials_layout_header_direction";
  ALTER TABLE "_pages_v_blocks_logo_strip" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum__pages_v_blocks_logo_strip_layout_header_direction";
  CREATE TYPE "public"."enum__pages_v_blocks_logo_strip_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "_pages_v_blocks_logo_strip" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum__pages_v_blocks_logo_strip_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum__pages_v_blocks_logo_strip_layout_header_direction";
  ALTER TABLE "home_blocks_video_row" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum_home_blocks_video_row_layout_header_direction";
  CREATE TYPE "public"."enum_home_blocks_video_row_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "home_blocks_video_row" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum_home_blocks_video_row_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum_home_blocks_video_row_layout_header_direction";
  ALTER TABLE "home_blocks_programs" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum_home_blocks_programs_layout_header_direction";
  CREATE TYPE "public"."enum_home_blocks_programs_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "home_blocks_programs" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum_home_blocks_programs_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum_home_blocks_programs_layout_header_direction";
  ALTER TABLE "home_blocks_testimonials" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum_home_blocks_testimonials_layout_header_direction";
  CREATE TYPE "public"."enum_home_blocks_testimonials_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "home_blocks_testimonials" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum_home_blocks_testimonials_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum_home_blocks_testimonials_layout_header_direction";
  ALTER TABLE "home_blocks_logo_strip" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum_home_blocks_logo_strip_layout_header_direction";
  CREATE TYPE "public"."enum_home_blocks_logo_strip_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "home_blocks_logo_strip" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum_home_blocks_logo_strip_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum_home_blocks_logo_strip_layout_header_direction";
  ALTER TABLE "_home_v_blocks_video_row" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum__home_v_blocks_video_row_layout_header_direction";
  CREATE TYPE "public"."enum__home_v_blocks_video_row_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "_home_v_blocks_video_row" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum__home_v_blocks_video_row_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum__home_v_blocks_video_row_layout_header_direction";
  ALTER TABLE "_home_v_blocks_programs" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum__home_v_blocks_programs_layout_header_direction";
  CREATE TYPE "public"."enum__home_v_blocks_programs_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "_home_v_blocks_programs" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum__home_v_blocks_programs_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum__home_v_blocks_programs_layout_header_direction";
  ALTER TABLE "_home_v_blocks_testimonials" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum__home_v_blocks_testimonials_layout_header_direction";
  CREATE TYPE "public"."enum__home_v_blocks_testimonials_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "_home_v_blocks_testimonials" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum__home_v_blocks_testimonials_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum__home_v_blocks_testimonials_layout_header_direction";
  ALTER TABLE "_home_v_blocks_logo_strip" ALTER COLUMN "layout_header_direction" SET DATA TYPE text;
  DROP TYPE "public"."enum__home_v_blocks_logo_strip_layout_header_direction";
  CREATE TYPE "public"."enum__home_v_blocks_logo_strip_layout_header_direction" AS ENUM('column', 'row');
  ALTER TABLE "_home_v_blocks_logo_strip" ALTER COLUMN "layout_header_direction" SET DATA TYPE "public"."enum__home_v_blocks_logo_strip_layout_header_direction" USING (CASE WHEN "layout_header_direction" = 'responsive' THEN 'row' ELSE "layout_header_direction" END)::"public"."enum__home_v_blocks_logo_strip_layout_header_direction";
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_primary_hex" SET DEFAULT '#087d78';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_primary_description" SET DEFAULT 'Brand teal';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_secondary_hex" SET DEFAULT '#f6c94c';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_secondary_description" SET DEFAULT 'Brand warm yellow';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_accent_hex" SET DEFAULT '#ef744f';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_accent_description" SET DEFAULT 'Warm coral accent';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_background_hex" SET DEFAULT '#fffdf7';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_dark_background_hex" SET DEFAULT '#15353b';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_light_background_hex" SET DEFAULT '#e7f5f6';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_light_background_description" SET DEFAULT 'Soft sky tinted background';
  ALTER TABLE "pages_blocks_hero" ADD COLUMN "divider_position" "enum_pages_blocks_hero_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_hero" ADD COLUMN "divider_colour" "enum_pages_blocks_hero_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_hero" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_rich_text" ADD COLUMN "divider_position" "enum_pages_blocks_rich_text_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_rich_text" ADD COLUMN "divider_colour" "enum_pages_blocks_rich_text_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_rich_text" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_text_media" ADD COLUMN "divider_position" "enum_pages_blocks_text_media_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_text_media" ADD COLUMN "divider_colour" "enum_pages_blocks_text_media_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_text_media" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_featured_video" ADD COLUMN "divider_position" "enum_pages_blocks_featured_video_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_featured_video" ADD COLUMN "divider_colour" "enum_pages_blocks_featured_video_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_featured_video" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_video_row" ADD COLUMN "divider_position" "enum_pages_blocks_video_row_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_video_row" ADD COLUMN "divider_colour" "enum_pages_blocks_video_row_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_video_row" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_announcements" ADD COLUMN "divider_position" "enum_pages_blocks_announcements_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_announcements" ADD COLUMN "divider_colour" "enum_pages_blocks_announcements_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_announcements" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_programs" ADD COLUMN "divider_position" "enum_pages_blocks_programs_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_programs" ADD COLUMN "divider_colour" "enum_pages_blocks_programs_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_programs" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_faq" ADD COLUMN "divider_position" "enum_pages_blocks_faq_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_faq" ADD COLUMN "divider_colour" "enum_pages_blocks_faq_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_faq" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_testimonials" ADD COLUMN "divider_position" "enum_pages_blocks_testimonials_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_testimonials" ADD COLUMN "divider_colour" "enum_pages_blocks_testimonials_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_testimonials" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_logo_strip" ADD COLUMN "divider_position" "enum_pages_blocks_logo_strip_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_logo_strip" ADD COLUMN "divider_colour" "enum_pages_blocks_logo_strip_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_logo_strip" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_schools_partners" ADD COLUMN "divider_position" "enum_pages_blocks_schools_partners_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_schools_partners" ADD COLUMN "divider_colour" "enum_pages_blocks_schools_partners_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_schools_partners" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_newsletter_cta" ADD COLUMN "divider_position" "enum_pages_blocks_newsletter_cta_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_newsletter_cta" ADD COLUMN "divider_colour" "enum_pages_blocks_newsletter_cta_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_newsletter_cta" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_contact_form" ADD COLUMN "divider_position" "enum_pages_blocks_contact_form_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_contact_form" ADD COLUMN "divider_colour" "enum_pages_blocks_contact_form_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_contact_form" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_coming_soon" ADD COLUMN "divider_position" "enum_pages_blocks_coming_soon_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_coming_soon" ADD COLUMN "divider_colour" "enum_pages_blocks_coming_soon_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_coming_soon" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_cta_banner" ADD COLUMN "divider_position" "enum_pages_blocks_cta_banner_divider_position" DEFAULT 'none';
  ALTER TABLE "pages_blocks_cta_banner" ADD COLUMN "divider_colour" "enum_pages_blocks_cta_banner_divider_colour" DEFAULT 'sky';
  ALTER TABLE "pages_blocks_cta_banner" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN "divider_position" "enum__pages_v_blocks_hero_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN "divider_colour" "enum__pages_v_blocks_hero_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD COLUMN "divider_position" "enum__pages_v_blocks_rich_text_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_rich_text" ADD COLUMN "divider_colour" "enum__pages_v_blocks_rich_text_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_rich_text" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_text_media" ADD COLUMN "divider_position" "enum__pages_v_blocks_text_media_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_text_media" ADD COLUMN "divider_colour" "enum__pages_v_blocks_text_media_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_text_media" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_featured_video" ADD COLUMN "divider_position" "enum__pages_v_blocks_featured_video_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_featured_video" ADD COLUMN "divider_colour" "enum__pages_v_blocks_featured_video_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_featured_video" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_video_row" ADD COLUMN "divider_position" "enum__pages_v_blocks_video_row_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_video_row" ADD COLUMN "divider_colour" "enum__pages_v_blocks_video_row_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_video_row" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_announcements" ADD COLUMN "divider_position" "enum__pages_v_blocks_announcements_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_announcements" ADD COLUMN "divider_colour" "enum__pages_v_blocks_announcements_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_announcements" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_programs" ADD COLUMN "divider_position" "enum__pages_v_blocks_programs_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_programs" ADD COLUMN "divider_colour" "enum__pages_v_blocks_programs_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_programs" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_faq" ADD COLUMN "divider_position" "enum__pages_v_blocks_faq_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_faq" ADD COLUMN "divider_colour" "enum__pages_v_blocks_faq_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_faq" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_testimonials" ADD COLUMN "divider_position" "enum__pages_v_blocks_testimonials_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_testimonials" ADD COLUMN "divider_colour" "enum__pages_v_blocks_testimonials_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_testimonials" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_logo_strip" ADD COLUMN "divider_position" "enum__pages_v_blocks_logo_strip_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_logo_strip" ADD COLUMN "divider_colour" "enum__pages_v_blocks_logo_strip_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_logo_strip" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_schools_partners" ADD COLUMN "divider_position" "enum__pages_v_blocks_schools_partners_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_schools_partners" ADD COLUMN "divider_colour" "enum__pages_v_blocks_schools_partners_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_schools_partners" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_newsletter_cta" ADD COLUMN "divider_position" "enum__pages_v_blocks_newsletter_cta_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_newsletter_cta" ADD COLUMN "divider_colour" "enum__pages_v_blocks_newsletter_cta_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_newsletter_cta" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_contact_form" ADD COLUMN "divider_position" "enum__pages_v_blocks_contact_form_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_contact_form" ADD COLUMN "divider_colour" "enum__pages_v_blocks_contact_form_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_contact_form" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_coming_soon" ADD COLUMN "divider_position" "enum__pages_v_blocks_coming_soon_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_coming_soon" ADD COLUMN "divider_colour" "enum__pages_v_blocks_coming_soon_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_coming_soon" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_cta_banner" ADD COLUMN "divider_position" "enum__pages_v_blocks_cta_banner_divider_position" DEFAULT 'none';
  ALTER TABLE "_pages_v_blocks_cta_banner" ADD COLUMN "divider_colour" "enum__pages_v_blocks_cta_banner_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_pages_v_blocks_cta_banner" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_hero" ADD COLUMN "divider_position" "enum_home_blocks_hero_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_hero" ADD COLUMN "divider_colour" "enum_home_blocks_hero_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_hero" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_rich_text" ADD COLUMN "divider_position" "enum_home_blocks_rich_text_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_rich_text" ADD COLUMN "divider_colour" "enum_home_blocks_rich_text_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_rich_text" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_text_media" ADD COLUMN "divider_position" "enum_home_blocks_text_media_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_text_media" ADD COLUMN "divider_colour" "enum_home_blocks_text_media_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_text_media" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_featured_video" ADD COLUMN "divider_position" "enum_home_blocks_featured_video_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_featured_video" ADD COLUMN "divider_colour" "enum_home_blocks_featured_video_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_featured_video" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_video_row" ADD COLUMN "divider_position" "enum_home_blocks_video_row_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_video_row" ADD COLUMN "divider_colour" "enum_home_blocks_video_row_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_video_row" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_announcements" ADD COLUMN "divider_position" "enum_home_blocks_announcements_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_announcements" ADD COLUMN "divider_colour" "enum_home_blocks_announcements_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_announcements" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_programs" ADD COLUMN "divider_position" "enum_home_blocks_programs_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_programs" ADD COLUMN "divider_colour" "enum_home_blocks_programs_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_programs" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_faq" ADD COLUMN "divider_position" "enum_home_blocks_faq_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_faq" ADD COLUMN "divider_colour" "enum_home_blocks_faq_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_faq" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_testimonials" ADD COLUMN "divider_position" "enum_home_blocks_testimonials_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_testimonials" ADD COLUMN "divider_colour" "enum_home_blocks_testimonials_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_testimonials" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_logo_strip" ADD COLUMN "divider_position" "enum_home_blocks_logo_strip_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_logo_strip" ADD COLUMN "divider_colour" "enum_home_blocks_logo_strip_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_logo_strip" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_schools_partners" ADD COLUMN "divider_position" "enum_home_blocks_schools_partners_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_schools_partners" ADD COLUMN "divider_colour" "enum_home_blocks_schools_partners_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_schools_partners" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_newsletter_cta" ADD COLUMN "divider_position" "enum_home_blocks_newsletter_cta_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_newsletter_cta" ADD COLUMN "divider_colour" "enum_home_blocks_newsletter_cta_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_newsletter_cta" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_contact_form" ADD COLUMN "divider_position" "enum_home_blocks_contact_form_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_contact_form" ADD COLUMN "divider_colour" "enum_home_blocks_contact_form_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_contact_form" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_coming_soon" ADD COLUMN "divider_position" "enum_home_blocks_coming_soon_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_coming_soon" ADD COLUMN "divider_colour" "enum_home_blocks_coming_soon_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_coming_soon" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "home_blocks_cta_banner" ADD COLUMN "divider_position" "enum_home_blocks_cta_banner_divider_position" DEFAULT 'none';
  ALTER TABLE "home_blocks_cta_banner" ADD COLUMN "divider_colour" "enum_home_blocks_cta_banner_divider_colour" DEFAULT 'sky';
  ALTER TABLE "home_blocks_cta_banner" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_hero" ADD COLUMN "divider_position" "enum__home_v_blocks_hero_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_hero" ADD COLUMN "divider_colour" "enum__home_v_blocks_hero_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_hero" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_rich_text" ADD COLUMN "divider_position" "enum__home_v_blocks_rich_text_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_rich_text" ADD COLUMN "divider_colour" "enum__home_v_blocks_rich_text_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_rich_text" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_text_media" ADD COLUMN "divider_position" "enum__home_v_blocks_text_media_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_text_media" ADD COLUMN "divider_colour" "enum__home_v_blocks_text_media_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_text_media" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_featured_video" ADD COLUMN "divider_position" "enum__home_v_blocks_featured_video_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_featured_video" ADD COLUMN "divider_colour" "enum__home_v_blocks_featured_video_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_featured_video" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_video_row" ADD COLUMN "divider_position" "enum__home_v_blocks_video_row_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_video_row" ADD COLUMN "divider_colour" "enum__home_v_blocks_video_row_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_video_row" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_announcements" ADD COLUMN "divider_position" "enum__home_v_blocks_announcements_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_announcements" ADD COLUMN "divider_colour" "enum__home_v_blocks_announcements_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_announcements" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_programs" ADD COLUMN "divider_position" "enum__home_v_blocks_programs_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_programs" ADD COLUMN "divider_colour" "enum__home_v_blocks_programs_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_programs" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_faq" ADD COLUMN "divider_position" "enum__home_v_blocks_faq_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_faq" ADD COLUMN "divider_colour" "enum__home_v_blocks_faq_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_faq" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_testimonials" ADD COLUMN "divider_position" "enum__home_v_blocks_testimonials_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_testimonials" ADD COLUMN "divider_colour" "enum__home_v_blocks_testimonials_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_testimonials" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_logo_strip" ADD COLUMN "divider_position" "enum__home_v_blocks_logo_strip_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_logo_strip" ADD COLUMN "divider_colour" "enum__home_v_blocks_logo_strip_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_logo_strip" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_schools_partners" ADD COLUMN "divider_position" "enum__home_v_blocks_schools_partners_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_schools_partners" ADD COLUMN "divider_colour" "enum__home_v_blocks_schools_partners_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_schools_partners" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_newsletter_cta" ADD COLUMN "divider_position" "enum__home_v_blocks_newsletter_cta_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_newsletter_cta" ADD COLUMN "divider_colour" "enum__home_v_blocks_newsletter_cta_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_newsletter_cta" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_contact_form" ADD COLUMN "divider_position" "enum__home_v_blocks_contact_form_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_contact_form" ADD COLUMN "divider_colour" "enum__home_v_blocks_contact_form_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_contact_form" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_coming_soon" ADD COLUMN "divider_position" "enum__home_v_blocks_coming_soon_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_coming_soon" ADD COLUMN "divider_colour" "enum__home_v_blocks_coming_soon_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_coming_soon" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "_home_v_blocks_cta_banner" ADD COLUMN "divider_position" "enum__home_v_blocks_cta_banner_divider_position" DEFAULT 'none';
  ALTER TABLE "_home_v_blocks_cta_banner" ADD COLUMN "divider_colour" "enum__home_v_blocks_cta_banner_divider_colour" DEFAULT 'sky';
  ALTER TABLE "_home_v_blocks_cta_banner" ADD COLUMN "divider_flip" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_marquee_items" ADD CONSTRAINT "pages_blocks_marquee_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_marquee"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_marquee" ADD CONSTRAINT "pages_blocks_marquee_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_marquee" ADD CONSTRAINT "pages_blocks_marquee_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_marquee" ADD CONSTRAINT "pages_blocks_marquee_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_marquee" ADD CONSTRAINT "pages_blocks_marquee_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_grid_cards" ADD CONSTRAINT "pages_blocks_steps_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_steps_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_grid" ADD CONSTRAINT "pages_blocks_steps_grid_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_grid" ADD CONSTRAINT "pages_blocks_steps_grid_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_grid" ADD CONSTRAINT "pages_blocks_steps_grid_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_grid" ADD CONSTRAINT "pages_blocks_steps_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_subjects_list_items" ADD CONSTRAINT "pages_blocks_subjects_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_subjects_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_subjects_list" ADD CONSTRAINT "pages_blocks_subjects_list_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_subjects_list" ADD CONSTRAINT "pages_blocks_subjects_list_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_subjects_list" ADD CONSTRAINT "pages_blocks_subjects_list_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_subjects_list" ADD CONSTRAINT "pages_blocks_subjects_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_mascot_grid_cards" ADD CONSTRAINT "pages_blocks_mascot_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_mascot_grid_cards" ADD CONSTRAINT "pages_blocks_mascot_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_mascot_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_mascot_grid" ADD CONSTRAINT "pages_blocks_mascot_grid_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_mascot_grid" ADD CONSTRAINT "pages_blocks_mascot_grid_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_mascot_grid" ADD CONSTRAINT "pages_blocks_mascot_grid_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_mascot_grid" ADD CONSTRAINT "pages_blocks_mascot_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pathway_cards_cards" ADD CONSTRAINT "pages_blocks_pathway_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_pathway_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pathway_cards" ADD CONSTRAINT "pages_blocks_pathway_cards_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_pathway_cards" ADD CONSTRAINT "pages_blocks_pathway_cards_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_pathway_cards" ADD CONSTRAINT "pages_blocks_pathway_cards_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_pathway_cards" ADD CONSTRAINT "pages_blocks_pathway_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_cards_cards_features" ADD CONSTRAINT "pages_blocks_pricing_cards_cards_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_pricing_cards_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_cards_cards" ADD CONSTRAINT "pages_blocks_pricing_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_pricing_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_cards" ADD CONSTRAINT "pages_blocks_pricing_cards_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_cards" ADD CONSTRAINT "pages_blocks_pricing_cards_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_cards" ADD CONSTRAINT "pages_blocks_pricing_cards_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_pricing_cards" ADD CONSTRAINT "pages_blocks_pricing_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_marquee_items" ADD CONSTRAINT "_pages_v_blocks_marquee_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_marquee"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_marquee" ADD CONSTRAINT "_pages_v_blocks_marquee_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_marquee" ADD CONSTRAINT "_pages_v_blocks_marquee_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_marquee" ADD CONSTRAINT "_pages_v_blocks_marquee_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_marquee" ADD CONSTRAINT "_pages_v_blocks_marquee_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_grid_cards" ADD CONSTRAINT "_pages_v_blocks_steps_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_steps_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_grid" ADD CONSTRAINT "_pages_v_blocks_steps_grid_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_grid" ADD CONSTRAINT "_pages_v_blocks_steps_grid_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_grid" ADD CONSTRAINT "_pages_v_blocks_steps_grid_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_grid" ADD CONSTRAINT "_pages_v_blocks_steps_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_subjects_list_items" ADD CONSTRAINT "_pages_v_blocks_subjects_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_subjects_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_subjects_list" ADD CONSTRAINT "_pages_v_blocks_subjects_list_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_subjects_list" ADD CONSTRAINT "_pages_v_blocks_subjects_list_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_subjects_list" ADD CONSTRAINT "_pages_v_blocks_subjects_list_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_subjects_list" ADD CONSTRAINT "_pages_v_blocks_subjects_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_mascot_grid_cards" ADD CONSTRAINT "_pages_v_blocks_mascot_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_mascot_grid_cards" ADD CONSTRAINT "_pages_v_blocks_mascot_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_mascot_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_mascot_grid" ADD CONSTRAINT "_pages_v_blocks_mascot_grid_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_mascot_grid" ADD CONSTRAINT "_pages_v_blocks_mascot_grid_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_mascot_grid" ADD CONSTRAINT "_pages_v_blocks_mascot_grid_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_mascot_grid" ADD CONSTRAINT "_pages_v_blocks_mascot_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pathway_cards_cards" ADD CONSTRAINT "_pages_v_blocks_pathway_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_pathway_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pathway_cards" ADD CONSTRAINT "_pages_v_blocks_pathway_cards_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pathway_cards" ADD CONSTRAINT "_pages_v_blocks_pathway_cards_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pathway_cards" ADD CONSTRAINT "_pages_v_blocks_pathway_cards_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pathway_cards" ADD CONSTRAINT "_pages_v_blocks_pathway_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_cards_cards_features" ADD CONSTRAINT "_pages_v_blocks_pricing_cards_cards_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_pricing_cards_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_cards_cards" ADD CONSTRAINT "_pages_v_blocks_pricing_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_pricing_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_cards" ADD CONSTRAINT "_pages_v_blocks_pricing_cards_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_cards" ADD CONSTRAINT "_pages_v_blocks_pricing_cards_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_cards" ADD CONSTRAINT "_pages_v_blocks_pricing_cards_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pricing_cards" ADD CONSTRAINT "_pages_v_blocks_pricing_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_marquee_items" ADD CONSTRAINT "home_blocks_marquee_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_marquee"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_marquee" ADD CONSTRAINT "home_blocks_marquee_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_marquee" ADD CONSTRAINT "home_blocks_marquee_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_marquee" ADD CONSTRAINT "home_blocks_marquee_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_marquee" ADD CONSTRAINT "home_blocks_marquee_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_steps_grid_cards" ADD CONSTRAINT "home_blocks_steps_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_steps_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_steps_grid" ADD CONSTRAINT "home_blocks_steps_grid_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_steps_grid" ADD CONSTRAINT "home_blocks_steps_grid_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_steps_grid" ADD CONSTRAINT "home_blocks_steps_grid_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_steps_grid" ADD CONSTRAINT "home_blocks_steps_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_subjects_list_items" ADD CONSTRAINT "home_blocks_subjects_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_subjects_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_subjects_list" ADD CONSTRAINT "home_blocks_subjects_list_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_subjects_list" ADD CONSTRAINT "home_blocks_subjects_list_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_subjects_list" ADD CONSTRAINT "home_blocks_subjects_list_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_subjects_list" ADD CONSTRAINT "home_blocks_subjects_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_mascot_grid_cards" ADD CONSTRAINT "home_blocks_mascot_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_mascot_grid_cards" ADD CONSTRAINT "home_blocks_mascot_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_mascot_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_mascot_grid" ADD CONSTRAINT "home_blocks_mascot_grid_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_mascot_grid" ADD CONSTRAINT "home_blocks_mascot_grid_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_mascot_grid" ADD CONSTRAINT "home_blocks_mascot_grid_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_mascot_grid" ADD CONSTRAINT "home_blocks_mascot_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_pathway_cards_cards" ADD CONSTRAINT "home_blocks_pathway_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_pathway_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_pathway_cards" ADD CONSTRAINT "home_blocks_pathway_cards_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_pathway_cards" ADD CONSTRAINT "home_blocks_pathway_cards_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_pathway_cards" ADD CONSTRAINT "home_blocks_pathway_cards_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_pathway_cards" ADD CONSTRAINT "home_blocks_pathway_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_pricing_cards_cards_features" ADD CONSTRAINT "home_blocks_pricing_cards_cards_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_pricing_cards_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_pricing_cards_cards" ADD CONSTRAINT "home_blocks_pricing_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_blocks_pricing_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_blocks_pricing_cards" ADD CONSTRAINT "home_blocks_pricing_cards_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_pricing_cards" ADD CONSTRAINT "home_blocks_pricing_cards_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_pricing_cards" ADD CONSTRAINT "home_blocks_pricing_cards_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_blocks_pricing_cards" ADD CONSTRAINT "home_blocks_pricing_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_marquee_items" ADD CONSTRAINT "_home_v_blocks_marquee_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_marquee"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_marquee" ADD CONSTRAINT "_home_v_blocks_marquee_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_marquee" ADD CONSTRAINT "_home_v_blocks_marquee_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_marquee" ADD CONSTRAINT "_home_v_blocks_marquee_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_marquee" ADD CONSTRAINT "_home_v_blocks_marquee_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_steps_grid_cards" ADD CONSTRAINT "_home_v_blocks_steps_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_steps_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_steps_grid" ADD CONSTRAINT "_home_v_blocks_steps_grid_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_steps_grid" ADD CONSTRAINT "_home_v_blocks_steps_grid_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_steps_grid" ADD CONSTRAINT "_home_v_blocks_steps_grid_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_steps_grid" ADD CONSTRAINT "_home_v_blocks_steps_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_subjects_list_items" ADD CONSTRAINT "_home_v_blocks_subjects_list_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_subjects_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_subjects_list" ADD CONSTRAINT "_home_v_blocks_subjects_list_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_subjects_list" ADD CONSTRAINT "_home_v_blocks_subjects_list_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_subjects_list" ADD CONSTRAINT "_home_v_blocks_subjects_list_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_subjects_list" ADD CONSTRAINT "_home_v_blocks_subjects_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_mascot_grid_cards" ADD CONSTRAINT "_home_v_blocks_mascot_grid_cards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_mascot_grid_cards" ADD CONSTRAINT "_home_v_blocks_mascot_grid_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_mascot_grid"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_mascot_grid" ADD CONSTRAINT "_home_v_blocks_mascot_grid_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_mascot_grid" ADD CONSTRAINT "_home_v_blocks_mascot_grid_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_mascot_grid" ADD CONSTRAINT "_home_v_blocks_mascot_grid_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_mascot_grid" ADD CONSTRAINT "_home_v_blocks_mascot_grid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pathway_cards_cards" ADD CONSTRAINT "_home_v_blocks_pathway_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_pathway_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pathway_cards" ADD CONSTRAINT "_home_v_blocks_pathway_cards_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pathway_cards" ADD CONSTRAINT "_home_v_blocks_pathway_cards_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pathway_cards" ADD CONSTRAINT "_home_v_blocks_pathway_cards_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pathway_cards" ADD CONSTRAINT "_home_v_blocks_pathway_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pricing_cards_cards_features" ADD CONSTRAINT "_home_v_blocks_pricing_cards_cards_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_pricing_cards_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pricing_cards_cards" ADD CONSTRAINT "_home_v_blocks_pricing_cards_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v_blocks_pricing_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pricing_cards" ADD CONSTRAINT "_home_v_blocks_pricing_cards_background_image_id_media_id_fk" FOREIGN KEY ("background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pricing_cards" ADD CONSTRAINT "_home_v_blocks_pricing_cards_background_video_id_videos_id_fk" FOREIGN KEY ("background_video_id") REFERENCES "public"."videos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pricing_cards" ADD CONSTRAINT "_home_v_blocks_pricing_cards_background_poster_image_id_media_id_fk" FOREIGN KEY ("background_poster_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_blocks_pricing_cards" ADD CONSTRAINT "_home_v_blocks_pricing_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_marquee_items_order_idx" ON "pages_blocks_marquee_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_marquee_items_parent_id_idx" ON "pages_blocks_marquee_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_marquee_order_idx" ON "pages_blocks_marquee" USING btree ("_order");
  CREATE INDEX "pages_blocks_marquee_parent_id_idx" ON "pages_blocks_marquee" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_marquee_path_idx" ON "pages_blocks_marquee" USING btree ("_path");
  CREATE INDEX "pages_blocks_marquee_background_background_image_idx" ON "pages_blocks_marquee" USING btree ("background_image_id");
  CREATE INDEX "pages_blocks_marquee_background_background_video_idx" ON "pages_blocks_marquee" USING btree ("background_video_id");
  CREATE INDEX "pages_blocks_marquee_background_background_poster_image_idx" ON "pages_blocks_marquee" USING btree ("background_poster_image_id");
  CREATE INDEX "pages_blocks_steps_grid_cards_order_idx" ON "pages_blocks_steps_grid_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_steps_grid_cards_parent_id_idx" ON "pages_blocks_steps_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_steps_grid_order_idx" ON "pages_blocks_steps_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_steps_grid_parent_id_idx" ON "pages_blocks_steps_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_steps_grid_path_idx" ON "pages_blocks_steps_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_steps_grid_background_background_image_idx" ON "pages_blocks_steps_grid" USING btree ("background_image_id");
  CREATE INDEX "pages_blocks_steps_grid_background_background_video_idx" ON "pages_blocks_steps_grid" USING btree ("background_video_id");
  CREATE INDEX "pages_blocks_steps_grid_background_background_poster_ima_idx" ON "pages_blocks_steps_grid" USING btree ("background_poster_image_id");
  CREATE INDEX "pages_blocks_subjects_list_items_order_idx" ON "pages_blocks_subjects_list_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_subjects_list_items_parent_id_idx" ON "pages_blocks_subjects_list_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_subjects_list_order_idx" ON "pages_blocks_subjects_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_subjects_list_parent_id_idx" ON "pages_blocks_subjects_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_subjects_list_path_idx" ON "pages_blocks_subjects_list" USING btree ("_path");
  CREATE INDEX "pages_blocks_subjects_list_background_background_image_idx" ON "pages_blocks_subjects_list" USING btree ("background_image_id");
  CREATE INDEX "pages_blocks_subjects_list_background_background_video_idx" ON "pages_blocks_subjects_list" USING btree ("background_video_id");
  CREATE INDEX "pages_blocks_subjects_list_background_background_poster__idx" ON "pages_blocks_subjects_list" USING btree ("background_poster_image_id");
  CREATE INDEX "pages_blocks_mascot_grid_cards_order_idx" ON "pages_blocks_mascot_grid_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_mascot_grid_cards_parent_id_idx" ON "pages_blocks_mascot_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_mascot_grid_cards_image_idx" ON "pages_blocks_mascot_grid_cards" USING btree ("image_id");
  CREATE INDEX "pages_blocks_mascot_grid_order_idx" ON "pages_blocks_mascot_grid" USING btree ("_order");
  CREATE INDEX "pages_blocks_mascot_grid_parent_id_idx" ON "pages_blocks_mascot_grid" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_mascot_grid_path_idx" ON "pages_blocks_mascot_grid" USING btree ("_path");
  CREATE INDEX "pages_blocks_mascot_grid_background_background_image_idx" ON "pages_blocks_mascot_grid" USING btree ("background_image_id");
  CREATE INDEX "pages_blocks_mascot_grid_background_background_video_idx" ON "pages_blocks_mascot_grid" USING btree ("background_video_id");
  CREATE INDEX "pages_blocks_mascot_grid_background_background_poster_im_idx" ON "pages_blocks_mascot_grid" USING btree ("background_poster_image_id");
  CREATE INDEX "pages_blocks_pathway_cards_cards_order_idx" ON "pages_blocks_pathway_cards_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_pathway_cards_cards_parent_id_idx" ON "pages_blocks_pathway_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pathway_cards_order_idx" ON "pages_blocks_pathway_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_pathway_cards_parent_id_idx" ON "pages_blocks_pathway_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pathway_cards_path_idx" ON "pages_blocks_pathway_cards" USING btree ("_path");
  CREATE INDEX "pages_blocks_pathway_cards_background_background_image_idx" ON "pages_blocks_pathway_cards" USING btree ("background_image_id");
  CREATE INDEX "pages_blocks_pathway_cards_background_background_video_idx" ON "pages_blocks_pathway_cards" USING btree ("background_video_id");
  CREATE INDEX "pages_blocks_pathway_cards_background_background_poster__idx" ON "pages_blocks_pathway_cards" USING btree ("background_poster_image_id");
  CREATE INDEX "pages_blocks_pricing_cards_cards_features_order_idx" ON "pages_blocks_pricing_cards_cards_features" USING btree ("_order");
  CREATE INDEX "pages_blocks_pricing_cards_cards_features_parent_id_idx" ON "pages_blocks_pricing_cards_cards_features" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pricing_cards_cards_order_idx" ON "pages_blocks_pricing_cards_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_pricing_cards_cards_parent_id_idx" ON "pages_blocks_pricing_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pricing_cards_order_idx" ON "pages_blocks_pricing_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_pricing_cards_parent_id_idx" ON "pages_blocks_pricing_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pricing_cards_path_idx" ON "pages_blocks_pricing_cards" USING btree ("_path");
  CREATE INDEX "pages_blocks_pricing_cards_background_background_image_idx" ON "pages_blocks_pricing_cards" USING btree ("background_image_id");
  CREATE INDEX "pages_blocks_pricing_cards_background_background_video_idx" ON "pages_blocks_pricing_cards" USING btree ("background_video_id");
  CREATE INDEX "pages_blocks_pricing_cards_background_background_poster__idx" ON "pages_blocks_pricing_cards" USING btree ("background_poster_image_id");
  CREATE INDEX "_pages_v_blocks_marquee_items_order_idx" ON "_pages_v_blocks_marquee_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_marquee_items_parent_id_idx" ON "_pages_v_blocks_marquee_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_marquee_order_idx" ON "_pages_v_blocks_marquee" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_marquee_parent_id_idx" ON "_pages_v_blocks_marquee" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_marquee_path_idx" ON "_pages_v_blocks_marquee" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_marquee_background_background_image_idx" ON "_pages_v_blocks_marquee" USING btree ("background_image_id");
  CREATE INDEX "_pages_v_blocks_marquee_background_background_video_idx" ON "_pages_v_blocks_marquee" USING btree ("background_video_id");
  CREATE INDEX "_pages_v_blocks_marquee_background_background_poster_ima_idx" ON "_pages_v_blocks_marquee" USING btree ("background_poster_image_id");
  CREATE INDEX "_pages_v_blocks_steps_grid_cards_order_idx" ON "_pages_v_blocks_steps_grid_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_steps_grid_cards_parent_id_idx" ON "_pages_v_blocks_steps_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_steps_grid_order_idx" ON "_pages_v_blocks_steps_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_steps_grid_parent_id_idx" ON "_pages_v_blocks_steps_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_steps_grid_path_idx" ON "_pages_v_blocks_steps_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_steps_grid_background_background_image_idx" ON "_pages_v_blocks_steps_grid" USING btree ("background_image_id");
  CREATE INDEX "_pages_v_blocks_steps_grid_background_background_video_idx" ON "_pages_v_blocks_steps_grid" USING btree ("background_video_id");
  CREATE INDEX "_pages_v_blocks_steps_grid_background_background_poster__idx" ON "_pages_v_blocks_steps_grid" USING btree ("background_poster_image_id");
  CREATE INDEX "_pages_v_blocks_subjects_list_items_order_idx" ON "_pages_v_blocks_subjects_list_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_subjects_list_items_parent_id_idx" ON "_pages_v_blocks_subjects_list_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_subjects_list_order_idx" ON "_pages_v_blocks_subjects_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_subjects_list_parent_id_idx" ON "_pages_v_blocks_subjects_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_subjects_list_path_idx" ON "_pages_v_blocks_subjects_list" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_subjects_list_background_background_imag_idx" ON "_pages_v_blocks_subjects_list" USING btree ("background_image_id");
  CREATE INDEX "_pages_v_blocks_subjects_list_background_background_vide_idx" ON "_pages_v_blocks_subjects_list" USING btree ("background_video_id");
  CREATE INDEX "_pages_v_blocks_subjects_list_background_background_post_idx" ON "_pages_v_blocks_subjects_list" USING btree ("background_poster_image_id");
  CREATE INDEX "_pages_v_blocks_mascot_grid_cards_order_idx" ON "_pages_v_blocks_mascot_grid_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_mascot_grid_cards_parent_id_idx" ON "_pages_v_blocks_mascot_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_mascot_grid_cards_image_idx" ON "_pages_v_blocks_mascot_grid_cards" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_mascot_grid_order_idx" ON "_pages_v_blocks_mascot_grid" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_mascot_grid_parent_id_idx" ON "_pages_v_blocks_mascot_grid" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_mascot_grid_path_idx" ON "_pages_v_blocks_mascot_grid" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_mascot_grid_background_background_image_idx" ON "_pages_v_blocks_mascot_grid" USING btree ("background_image_id");
  CREATE INDEX "_pages_v_blocks_mascot_grid_background_background_video_idx" ON "_pages_v_blocks_mascot_grid" USING btree ("background_video_id");
  CREATE INDEX "_pages_v_blocks_mascot_grid_background_background_poster_idx" ON "_pages_v_blocks_mascot_grid" USING btree ("background_poster_image_id");
  CREATE INDEX "_pages_v_blocks_pathway_cards_cards_order_idx" ON "_pages_v_blocks_pathway_cards_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pathway_cards_cards_parent_id_idx" ON "_pages_v_blocks_pathway_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pathway_cards_order_idx" ON "_pages_v_blocks_pathway_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pathway_cards_parent_id_idx" ON "_pages_v_blocks_pathway_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pathway_cards_path_idx" ON "_pages_v_blocks_pathway_cards" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_pathway_cards_background_background_imag_idx" ON "_pages_v_blocks_pathway_cards" USING btree ("background_image_id");
  CREATE INDEX "_pages_v_blocks_pathway_cards_background_background_vide_idx" ON "_pages_v_blocks_pathway_cards" USING btree ("background_video_id");
  CREATE INDEX "_pages_v_blocks_pathway_cards_background_background_post_idx" ON "_pages_v_blocks_pathway_cards" USING btree ("background_poster_image_id");
  CREATE INDEX "_pages_v_blocks_pricing_cards_cards_features_order_idx" ON "_pages_v_blocks_pricing_cards_cards_features" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pricing_cards_cards_features_parent_id_idx" ON "_pages_v_blocks_pricing_cards_cards_features" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pricing_cards_cards_order_idx" ON "_pages_v_blocks_pricing_cards_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pricing_cards_cards_parent_id_idx" ON "_pages_v_blocks_pricing_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pricing_cards_order_idx" ON "_pages_v_blocks_pricing_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pricing_cards_parent_id_idx" ON "_pages_v_blocks_pricing_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pricing_cards_path_idx" ON "_pages_v_blocks_pricing_cards" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_pricing_cards_background_background_imag_idx" ON "_pages_v_blocks_pricing_cards" USING btree ("background_image_id");
  CREATE INDEX "_pages_v_blocks_pricing_cards_background_background_vide_idx" ON "_pages_v_blocks_pricing_cards" USING btree ("background_video_id");
  CREATE INDEX "_pages_v_blocks_pricing_cards_background_background_post_idx" ON "_pages_v_blocks_pricing_cards" USING btree ("background_poster_image_id");
  CREATE INDEX "home_blocks_marquee_items_order_idx" ON "home_blocks_marquee_items" USING btree ("_order");
  CREATE INDEX "home_blocks_marquee_items_parent_id_idx" ON "home_blocks_marquee_items" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_marquee_order_idx" ON "home_blocks_marquee" USING btree ("_order");
  CREATE INDEX "home_blocks_marquee_parent_id_idx" ON "home_blocks_marquee" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_marquee_path_idx" ON "home_blocks_marquee" USING btree ("_path");
  CREATE INDEX "home_blocks_marquee_background_background_image_idx" ON "home_blocks_marquee" USING btree ("background_image_id");
  CREATE INDEX "home_blocks_marquee_background_background_video_idx" ON "home_blocks_marquee" USING btree ("background_video_id");
  CREATE INDEX "home_blocks_marquee_background_background_poster_image_idx" ON "home_blocks_marquee" USING btree ("background_poster_image_id");
  CREATE INDEX "home_blocks_steps_grid_cards_order_idx" ON "home_blocks_steps_grid_cards" USING btree ("_order");
  CREATE INDEX "home_blocks_steps_grid_cards_parent_id_idx" ON "home_blocks_steps_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_steps_grid_order_idx" ON "home_blocks_steps_grid" USING btree ("_order");
  CREATE INDEX "home_blocks_steps_grid_parent_id_idx" ON "home_blocks_steps_grid" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_steps_grid_path_idx" ON "home_blocks_steps_grid" USING btree ("_path");
  CREATE INDEX "home_blocks_steps_grid_background_background_image_idx" ON "home_blocks_steps_grid" USING btree ("background_image_id");
  CREATE INDEX "home_blocks_steps_grid_background_background_video_idx" ON "home_blocks_steps_grid" USING btree ("background_video_id");
  CREATE INDEX "home_blocks_steps_grid_background_background_poster_imag_idx" ON "home_blocks_steps_grid" USING btree ("background_poster_image_id");
  CREATE INDEX "home_blocks_subjects_list_items_order_idx" ON "home_blocks_subjects_list_items" USING btree ("_order");
  CREATE INDEX "home_blocks_subjects_list_items_parent_id_idx" ON "home_blocks_subjects_list_items" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_subjects_list_order_idx" ON "home_blocks_subjects_list" USING btree ("_order");
  CREATE INDEX "home_blocks_subjects_list_parent_id_idx" ON "home_blocks_subjects_list" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_subjects_list_path_idx" ON "home_blocks_subjects_list" USING btree ("_path");
  CREATE INDEX "home_blocks_subjects_list_background_background_image_idx" ON "home_blocks_subjects_list" USING btree ("background_image_id");
  CREATE INDEX "home_blocks_subjects_list_background_background_video_idx" ON "home_blocks_subjects_list" USING btree ("background_video_id");
  CREATE INDEX "home_blocks_subjects_list_background_background_poster_i_idx" ON "home_blocks_subjects_list" USING btree ("background_poster_image_id");
  CREATE INDEX "home_blocks_mascot_grid_cards_order_idx" ON "home_blocks_mascot_grid_cards" USING btree ("_order");
  CREATE INDEX "home_blocks_mascot_grid_cards_parent_id_idx" ON "home_blocks_mascot_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_mascot_grid_cards_image_idx" ON "home_blocks_mascot_grid_cards" USING btree ("image_id");
  CREATE INDEX "home_blocks_mascot_grid_order_idx" ON "home_blocks_mascot_grid" USING btree ("_order");
  CREATE INDEX "home_blocks_mascot_grid_parent_id_idx" ON "home_blocks_mascot_grid" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_mascot_grid_path_idx" ON "home_blocks_mascot_grid" USING btree ("_path");
  CREATE INDEX "home_blocks_mascot_grid_background_background_image_idx" ON "home_blocks_mascot_grid" USING btree ("background_image_id");
  CREATE INDEX "home_blocks_mascot_grid_background_background_video_idx" ON "home_blocks_mascot_grid" USING btree ("background_video_id");
  CREATE INDEX "home_blocks_mascot_grid_background_background_poster_ima_idx" ON "home_blocks_mascot_grid" USING btree ("background_poster_image_id");
  CREATE INDEX "home_blocks_pathway_cards_cards_order_idx" ON "home_blocks_pathway_cards_cards" USING btree ("_order");
  CREATE INDEX "home_blocks_pathway_cards_cards_parent_id_idx" ON "home_blocks_pathway_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_pathway_cards_order_idx" ON "home_blocks_pathway_cards" USING btree ("_order");
  CREATE INDEX "home_blocks_pathway_cards_parent_id_idx" ON "home_blocks_pathway_cards" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_pathway_cards_path_idx" ON "home_blocks_pathway_cards" USING btree ("_path");
  CREATE INDEX "home_blocks_pathway_cards_background_background_image_idx" ON "home_blocks_pathway_cards" USING btree ("background_image_id");
  CREATE INDEX "home_blocks_pathway_cards_background_background_video_idx" ON "home_blocks_pathway_cards" USING btree ("background_video_id");
  CREATE INDEX "home_blocks_pathway_cards_background_background_poster_i_idx" ON "home_blocks_pathway_cards" USING btree ("background_poster_image_id");
  CREATE INDEX "home_blocks_pricing_cards_cards_features_order_idx" ON "home_blocks_pricing_cards_cards_features" USING btree ("_order");
  CREATE INDEX "home_blocks_pricing_cards_cards_features_parent_id_idx" ON "home_blocks_pricing_cards_cards_features" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_pricing_cards_cards_order_idx" ON "home_blocks_pricing_cards_cards" USING btree ("_order");
  CREATE INDEX "home_blocks_pricing_cards_cards_parent_id_idx" ON "home_blocks_pricing_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_pricing_cards_order_idx" ON "home_blocks_pricing_cards" USING btree ("_order");
  CREATE INDEX "home_blocks_pricing_cards_parent_id_idx" ON "home_blocks_pricing_cards" USING btree ("_parent_id");
  CREATE INDEX "home_blocks_pricing_cards_path_idx" ON "home_blocks_pricing_cards" USING btree ("_path");
  CREATE INDEX "home_blocks_pricing_cards_background_background_image_idx" ON "home_blocks_pricing_cards" USING btree ("background_image_id");
  CREATE INDEX "home_blocks_pricing_cards_background_background_video_idx" ON "home_blocks_pricing_cards" USING btree ("background_video_id");
  CREATE INDEX "home_blocks_pricing_cards_background_background_poster_i_idx" ON "home_blocks_pricing_cards" USING btree ("background_poster_image_id");
  CREATE INDEX "_home_v_blocks_marquee_items_order_idx" ON "_home_v_blocks_marquee_items" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_marquee_items_parent_id_idx" ON "_home_v_blocks_marquee_items" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_marquee_order_idx" ON "_home_v_blocks_marquee" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_marquee_parent_id_idx" ON "_home_v_blocks_marquee" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_marquee_path_idx" ON "_home_v_blocks_marquee" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_marquee_background_background_image_idx" ON "_home_v_blocks_marquee" USING btree ("background_image_id");
  CREATE INDEX "_home_v_blocks_marquee_background_background_video_idx" ON "_home_v_blocks_marquee" USING btree ("background_video_id");
  CREATE INDEX "_home_v_blocks_marquee_background_background_poster_imag_idx" ON "_home_v_blocks_marquee" USING btree ("background_poster_image_id");
  CREATE INDEX "_home_v_blocks_steps_grid_cards_order_idx" ON "_home_v_blocks_steps_grid_cards" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_steps_grid_cards_parent_id_idx" ON "_home_v_blocks_steps_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_steps_grid_order_idx" ON "_home_v_blocks_steps_grid" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_steps_grid_parent_id_idx" ON "_home_v_blocks_steps_grid" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_steps_grid_path_idx" ON "_home_v_blocks_steps_grid" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_steps_grid_background_background_image_idx" ON "_home_v_blocks_steps_grid" USING btree ("background_image_id");
  CREATE INDEX "_home_v_blocks_steps_grid_background_background_video_idx" ON "_home_v_blocks_steps_grid" USING btree ("background_video_id");
  CREATE INDEX "_home_v_blocks_steps_grid_background_background_poster_i_idx" ON "_home_v_blocks_steps_grid" USING btree ("background_poster_image_id");
  CREATE INDEX "_home_v_blocks_subjects_list_items_order_idx" ON "_home_v_blocks_subjects_list_items" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_subjects_list_items_parent_id_idx" ON "_home_v_blocks_subjects_list_items" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_subjects_list_order_idx" ON "_home_v_blocks_subjects_list" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_subjects_list_parent_id_idx" ON "_home_v_blocks_subjects_list" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_subjects_list_path_idx" ON "_home_v_blocks_subjects_list" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_subjects_list_background_background_image_idx" ON "_home_v_blocks_subjects_list" USING btree ("background_image_id");
  CREATE INDEX "_home_v_blocks_subjects_list_background_background_video_idx" ON "_home_v_blocks_subjects_list" USING btree ("background_video_id");
  CREATE INDEX "_home_v_blocks_subjects_list_background_background_poste_idx" ON "_home_v_blocks_subjects_list" USING btree ("background_poster_image_id");
  CREATE INDEX "_home_v_blocks_mascot_grid_cards_order_idx" ON "_home_v_blocks_mascot_grid_cards" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_mascot_grid_cards_parent_id_idx" ON "_home_v_blocks_mascot_grid_cards" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_mascot_grid_cards_image_idx" ON "_home_v_blocks_mascot_grid_cards" USING btree ("image_id");
  CREATE INDEX "_home_v_blocks_mascot_grid_order_idx" ON "_home_v_blocks_mascot_grid" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_mascot_grid_parent_id_idx" ON "_home_v_blocks_mascot_grid" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_mascot_grid_path_idx" ON "_home_v_blocks_mascot_grid" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_mascot_grid_background_background_image_idx" ON "_home_v_blocks_mascot_grid" USING btree ("background_image_id");
  CREATE INDEX "_home_v_blocks_mascot_grid_background_background_video_idx" ON "_home_v_blocks_mascot_grid" USING btree ("background_video_id");
  CREATE INDEX "_home_v_blocks_mascot_grid_background_background_poster__idx" ON "_home_v_blocks_mascot_grid" USING btree ("background_poster_image_id");
  CREATE INDEX "_home_v_blocks_pathway_cards_cards_order_idx" ON "_home_v_blocks_pathway_cards_cards" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_pathway_cards_cards_parent_id_idx" ON "_home_v_blocks_pathway_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_pathway_cards_order_idx" ON "_home_v_blocks_pathway_cards" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_pathway_cards_parent_id_idx" ON "_home_v_blocks_pathway_cards" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_pathway_cards_path_idx" ON "_home_v_blocks_pathway_cards" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_pathway_cards_background_background_image_idx" ON "_home_v_blocks_pathway_cards" USING btree ("background_image_id");
  CREATE INDEX "_home_v_blocks_pathway_cards_background_background_video_idx" ON "_home_v_blocks_pathway_cards" USING btree ("background_video_id");
  CREATE INDEX "_home_v_blocks_pathway_cards_background_background_poste_idx" ON "_home_v_blocks_pathway_cards" USING btree ("background_poster_image_id");
  CREATE INDEX "_home_v_blocks_pricing_cards_cards_features_order_idx" ON "_home_v_blocks_pricing_cards_cards_features" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_pricing_cards_cards_features_parent_id_idx" ON "_home_v_blocks_pricing_cards_cards_features" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_pricing_cards_cards_order_idx" ON "_home_v_blocks_pricing_cards_cards" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_pricing_cards_cards_parent_id_idx" ON "_home_v_blocks_pricing_cards_cards" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_pricing_cards_order_idx" ON "_home_v_blocks_pricing_cards" USING btree ("_order");
  CREATE INDEX "_home_v_blocks_pricing_cards_parent_id_idx" ON "_home_v_blocks_pricing_cards" USING btree ("_parent_id");
  CREATE INDEX "_home_v_blocks_pricing_cards_path_idx" ON "_home_v_blocks_pricing_cards" USING btree ("_path");
  CREATE INDEX "_home_v_blocks_pricing_cards_background_background_image_idx" ON "_home_v_blocks_pricing_cards" USING btree ("background_image_id");
  CREATE INDEX "_home_v_blocks_pricing_cards_background_background_video_idx" ON "_home_v_blocks_pricing_cards" USING btree ("background_video_id");
  CREATE INDEX "_home_v_blocks_pricing_cards_background_background_poste_idx" ON "_home_v_blocks_pricing_cards" USING btree ("background_poster_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_pages_blocks_video_row_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum_pages_blocks_programs_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum_pages_blocks_testimonials_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum_pages_blocks_logo_strip_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum__pages_v_blocks_video_row_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum__pages_v_blocks_programs_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum__pages_v_blocks_testimonials_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum__pages_v_blocks_logo_strip_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum_home_blocks_video_row_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum_home_blocks_programs_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum_home_blocks_testimonials_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum_home_blocks_logo_strip_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum__home_v_blocks_video_row_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum__home_v_blocks_programs_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum__home_v_blocks_testimonials_layout_header_direction" ADD VALUE 'responsive';
  ALTER TYPE "public"."enum__home_v_blocks_logo_strip_layout_header_direction" ADD VALUE 'responsive';
  ALTER TABLE "pages_blocks_marquee_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_marquee" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_steps_grid_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_steps_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_subjects_list_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_subjects_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_mascot_grid_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_mascot_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pathway_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pathway_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pricing_cards_cards_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pricing_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pricing_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_marquee_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_marquee" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_steps_grid_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_steps_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_subjects_list_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_subjects_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_mascot_grid_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_mascot_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pathway_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pathway_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pricing_cards_cards_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pricing_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pricing_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_marquee_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_marquee" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_steps_grid_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_steps_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_subjects_list_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_subjects_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_mascot_grid_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_mascot_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_pathway_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_pathway_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_pricing_cards_cards_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_pricing_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_blocks_pricing_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_marquee_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_marquee" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_steps_grid_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_steps_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_subjects_list_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_subjects_list" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_mascot_grid_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_mascot_grid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_pathway_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_pathway_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_pricing_cards_cards_features" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_pricing_cards_cards" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_blocks_pricing_cards" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_marquee_items" CASCADE;
  DROP TABLE "pages_blocks_marquee" CASCADE;
  DROP TABLE "pages_blocks_steps_grid_cards" CASCADE;
  DROP TABLE "pages_blocks_steps_grid" CASCADE;
  DROP TABLE "pages_blocks_subjects_list_items" CASCADE;
  DROP TABLE "pages_blocks_subjects_list" CASCADE;
  DROP TABLE "pages_blocks_mascot_grid_cards" CASCADE;
  DROP TABLE "pages_blocks_mascot_grid" CASCADE;
  DROP TABLE "pages_blocks_pathway_cards_cards" CASCADE;
  DROP TABLE "pages_blocks_pathway_cards" CASCADE;
  DROP TABLE "pages_blocks_pricing_cards_cards_features" CASCADE;
  DROP TABLE "pages_blocks_pricing_cards_cards" CASCADE;
  DROP TABLE "pages_blocks_pricing_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_marquee_items" CASCADE;
  DROP TABLE "_pages_v_blocks_marquee" CASCADE;
  DROP TABLE "_pages_v_blocks_steps_grid_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_steps_grid" CASCADE;
  DROP TABLE "_pages_v_blocks_subjects_list_items" CASCADE;
  DROP TABLE "_pages_v_blocks_subjects_list" CASCADE;
  DROP TABLE "_pages_v_blocks_mascot_grid_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_mascot_grid" CASCADE;
  DROP TABLE "_pages_v_blocks_pathway_cards_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_pathway_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_pricing_cards_cards_features" CASCADE;
  DROP TABLE "_pages_v_blocks_pricing_cards_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_pricing_cards" CASCADE;
  DROP TABLE "home_blocks_marquee_items" CASCADE;
  DROP TABLE "home_blocks_marquee" CASCADE;
  DROP TABLE "home_blocks_steps_grid_cards" CASCADE;
  DROP TABLE "home_blocks_steps_grid" CASCADE;
  DROP TABLE "home_blocks_subjects_list_items" CASCADE;
  DROP TABLE "home_blocks_subjects_list" CASCADE;
  DROP TABLE "home_blocks_mascot_grid_cards" CASCADE;
  DROP TABLE "home_blocks_mascot_grid" CASCADE;
  DROP TABLE "home_blocks_pathway_cards_cards" CASCADE;
  DROP TABLE "home_blocks_pathway_cards" CASCADE;
  DROP TABLE "home_blocks_pricing_cards_cards_features" CASCADE;
  DROP TABLE "home_blocks_pricing_cards_cards" CASCADE;
  DROP TABLE "home_blocks_pricing_cards" CASCADE;
  DROP TABLE "_home_v_blocks_marquee_items" CASCADE;
  DROP TABLE "_home_v_blocks_marquee" CASCADE;
  DROP TABLE "_home_v_blocks_steps_grid_cards" CASCADE;
  DROP TABLE "_home_v_blocks_steps_grid" CASCADE;
  DROP TABLE "_home_v_blocks_subjects_list_items" CASCADE;
  DROP TABLE "_home_v_blocks_subjects_list" CASCADE;
  DROP TABLE "_home_v_blocks_mascot_grid_cards" CASCADE;
  DROP TABLE "_home_v_blocks_mascot_grid" CASCADE;
  DROP TABLE "_home_v_blocks_pathway_cards_cards" CASCADE;
  DROP TABLE "_home_v_blocks_pathway_cards" CASCADE;
  DROP TABLE "_home_v_blocks_pricing_cards_cards_features" CASCADE;
  DROP TABLE "_home_v_blocks_pricing_cards_cards" CASCADE;
  DROP TABLE "_home_v_blocks_pricing_cards" CASCADE;
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_primary_hex" SET DEFAULT '#234b38';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_primary_description" SET DEFAULT 'Brand forest green';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_secondary_hex" SET DEFAULT '#d5e56c';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_secondary_description" SET DEFAULT 'Brand lime';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_accent_hex" SET DEFAULT '#d47750';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_accent_description" SET DEFAULT 'Warm terracotta accent';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_background_hex" SET DEFAULT '#f7f6ef';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_dark_background_hex" SET DEFAULT '#18392d';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_light_background_hex" SET DEFAULT '#e9eadb';
  ALTER TABLE "site_settings" ALTER COLUMN "colour_scheme_light_background_description" SET DEFAULT 'Soft sage tinted background';
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_rich_text" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_rich_text" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_rich_text" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_text_media" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_text_media" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_text_media" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_featured_video" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_featured_video" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_featured_video" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_video_row" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_video_row" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_video_row" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_announcements" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_announcements" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_announcements" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_programs" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_programs" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_programs" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_faq" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_faq" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_faq" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_testimonials" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_testimonials" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_testimonials" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_logo_strip" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_logo_strip" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_logo_strip" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_schools_partners" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_schools_partners" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_schools_partners" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_newsletter_cta" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_newsletter_cta" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_newsletter_cta" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_contact_form" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_contact_form" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_contact_form" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_coming_soon" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_coming_soon" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_coming_soon" DROP COLUMN "divider_flip";
  ALTER TABLE "pages_blocks_cta_banner" DROP COLUMN "divider_position";
  ALTER TABLE "pages_blocks_cta_banner" DROP COLUMN "divider_colour";
  ALTER TABLE "pages_blocks_cta_banner" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_rich_text" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_rich_text" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_rich_text" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_text_media" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_text_media" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_text_media" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_featured_video" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_featured_video" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_featured_video" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_video_row" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_video_row" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_video_row" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_announcements" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_announcements" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_announcements" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_programs" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_programs" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_programs" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_faq" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_faq" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_faq" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_testimonials" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_testimonials" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_testimonials" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_logo_strip" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_logo_strip" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_logo_strip" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_schools_partners" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_schools_partners" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_schools_partners" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_newsletter_cta" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_newsletter_cta" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_newsletter_cta" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_contact_form" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_contact_form" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_contact_form" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_coming_soon" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_coming_soon" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_coming_soon" DROP COLUMN "divider_flip";
  ALTER TABLE "_pages_v_blocks_cta_banner" DROP COLUMN "divider_position";
  ALTER TABLE "_pages_v_blocks_cta_banner" DROP COLUMN "divider_colour";
  ALTER TABLE "_pages_v_blocks_cta_banner" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_hero" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_hero" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_hero" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_rich_text" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_rich_text" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_rich_text" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_text_media" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_text_media" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_text_media" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_featured_video" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_featured_video" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_featured_video" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_video_row" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_video_row" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_video_row" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_announcements" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_announcements" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_announcements" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_programs" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_programs" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_programs" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_faq" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_faq" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_faq" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_testimonials" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_testimonials" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_testimonials" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_logo_strip" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_logo_strip" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_logo_strip" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_schools_partners" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_schools_partners" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_schools_partners" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_newsletter_cta" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_newsletter_cta" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_newsletter_cta" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_contact_form" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_contact_form" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_contact_form" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_coming_soon" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_coming_soon" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_coming_soon" DROP COLUMN "divider_flip";
  ALTER TABLE "home_blocks_cta_banner" DROP COLUMN "divider_position";
  ALTER TABLE "home_blocks_cta_banner" DROP COLUMN "divider_colour";
  ALTER TABLE "home_blocks_cta_banner" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_hero" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_hero" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_hero" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_rich_text" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_rich_text" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_rich_text" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_text_media" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_text_media" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_text_media" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_featured_video" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_featured_video" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_featured_video" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_video_row" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_video_row" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_video_row" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_announcements" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_announcements" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_announcements" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_programs" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_programs" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_programs" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_faq" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_faq" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_faq" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_testimonials" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_testimonials" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_testimonials" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_logo_strip" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_logo_strip" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_logo_strip" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_schools_partners" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_schools_partners" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_schools_partners" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_newsletter_cta" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_newsletter_cta" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_newsletter_cta" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_contact_form" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_contact_form" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_contact_form" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_coming_soon" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_coming_soon" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_coming_soon" DROP COLUMN "divider_flip";
  ALTER TABLE "_home_v_blocks_cta_banner" DROP COLUMN "divider_position";
  ALTER TABLE "_home_v_blocks_cta_banner" DROP COLUMN "divider_colour";
  ALTER TABLE "_home_v_blocks_cta_banner" DROP COLUMN "divider_flip";
  DROP TYPE "public"."enum_pages_blocks_hero_divider_position";
  DROP TYPE "public"."enum_pages_blocks_hero_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_rich_text_divider_position";
  DROP TYPE "public"."enum_pages_blocks_rich_text_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_text_media_divider_position";
  DROP TYPE "public"."enum_pages_blocks_text_media_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_featured_video_divider_position";
  DROP TYPE "public"."enum_pages_blocks_featured_video_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_video_row_divider_position";
  DROP TYPE "public"."enum_pages_blocks_video_row_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_announcements_divider_position";
  DROP TYPE "public"."enum_pages_blocks_announcements_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_programs_divider_position";
  DROP TYPE "public"."enum_pages_blocks_programs_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_faq_divider_position";
  DROP TYPE "public"."enum_pages_blocks_faq_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_testimonials_divider_position";
  DROP TYPE "public"."enum_pages_blocks_testimonials_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_logo_strip_divider_position";
  DROP TYPE "public"."enum_pages_blocks_logo_strip_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_schools_partners_divider_position";
  DROP TYPE "public"."enum_pages_blocks_schools_partners_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_newsletter_cta_divider_position";
  DROP TYPE "public"."enum_pages_blocks_newsletter_cta_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_contact_form_divider_position";
  DROP TYPE "public"."enum_pages_blocks_contact_form_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_coming_soon_divider_position";
  DROP TYPE "public"."enum_pages_blocks_coming_soon_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_cta_banner_divider_position";
  DROP TYPE "public"."enum_pages_blocks_cta_banner_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_marquee_layout_width";
  DROP TYPE "public"."enum_pages_blocks_marquee_layout_padding_top";
  DROP TYPE "public"."enum_pages_blocks_marquee_layout_padding_bottom";
  DROP TYPE "public"."enum_pages_blocks_marquee_divider_position";
  DROP TYPE "public"."enum_pages_blocks_marquee_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_marquee_background_type";
  DROP TYPE "public"."enum_pages_blocks_marquee_background_size";
  DROP TYPE "public"."enum_pages_blocks_marquee_background_position";
  DROP TYPE "public"."enum_pages_blocks_marquee_background_repeat";
  DROP TYPE "public"."enum_pages_blocks_marquee_background_attachment";
  DROP TYPE "public"."enum_pages_blocks_marquee_background_text_tone";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_cards_tone";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_layout_header_direction";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_layout_justify_content";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_layout_align_items";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_layout_columns";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_layout_width";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_layout_gap";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_layout_header_spacing";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_layout_padding_top";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_layout_padding_bottom";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_divider_position";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_background_type";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_background_size";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_background_position";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_background_repeat";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_background_attachment";
  DROP TYPE "public"."enum_pages_blocks_steps_grid_background_text_tone";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_items_tone";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_layout_direction";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_layout_width";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_layout_gap";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_layout_header_spacing";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_layout_padding_top";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_layout_padding_bottom";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_divider_position";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_background_type";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_background_size";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_background_position";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_background_repeat";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_background_attachment";
  DROP TYPE "public"."enum_pages_blocks_subjects_list_background_text_tone";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_cards_tone";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_cards_mascot_asset";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_layout_header_direction";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_layout_justify_content";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_layout_align_items";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_layout_columns";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_layout_width";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_layout_gap";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_layout_header_spacing";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_layout_padding_top";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_layout_padding_bottom";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_divider_position";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_background_type";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_background_size";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_background_position";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_background_repeat";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_background_attachment";
  DROP TYPE "public"."enum_pages_blocks_mascot_grid_background_text_tone";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_layout_header_direction";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_layout_justify_content";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_layout_align_items";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_layout_columns";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_layout_width";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_layout_gap";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_layout_header_spacing";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_layout_padding_top";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_layout_padding_bottom";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_divider_position";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_background_type";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_background_size";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_background_position";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_background_repeat";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_background_attachment";
  DROP TYPE "public"."enum_pages_blocks_pathway_cards_background_text_tone";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_cards_tone";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_layout_header_direction";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_layout_justify_content";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_layout_align_items";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_layout_columns";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_layout_width";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_layout_gap";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_layout_header_spacing";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_layout_padding_top";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_layout_padding_bottom";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_divider_position";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_divider_colour";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_background_type";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_background_size";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_background_position";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_background_repeat";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_background_attachment";
  DROP TYPE "public"."enum_pages_blocks_pricing_cards_background_text_tone";
  DROP TYPE "public"."enum__pages_v_blocks_hero_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_hero_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_text_media_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_text_media_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_featured_video_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_featured_video_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_video_row_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_video_row_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_announcements_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_announcements_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_programs_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_programs_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_faq_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_faq_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_testimonials_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_logo_strip_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_logo_strip_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_schools_partners_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_schools_partners_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_newsletter_cta_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_newsletter_cta_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_contact_form_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_contact_form_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_coming_soon_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_coming_soon_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_cta_banner_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_cta_banner_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_layout_width";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_layout_padding_top";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_layout_padding_bottom";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_background_type";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_background_size";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_background_position";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_background_repeat";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_background_attachment";
  DROP TYPE "public"."enum__pages_v_blocks_marquee_background_text_tone";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_cards_tone";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_layout_header_direction";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_layout_justify_content";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_layout_align_items";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_layout_columns";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_layout_width";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_layout_gap";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_layout_header_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_layout_padding_top";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_layout_padding_bottom";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_background_type";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_background_size";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_background_position";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_background_repeat";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_background_attachment";
  DROP TYPE "public"."enum__pages_v_blocks_steps_grid_background_text_tone";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_items_tone";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_layout_direction";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_layout_width";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_layout_gap";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_layout_header_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_layout_padding_top";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_layout_padding_bottom";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_background_type";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_background_size";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_background_position";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_background_repeat";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_background_attachment";
  DROP TYPE "public"."enum__pages_v_blocks_subjects_list_background_text_tone";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_cards_tone";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_cards_mascot_asset";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_header_direction";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_justify_content";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_align_items";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_columns";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_width";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_gap";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_header_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_padding_top";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_layout_padding_bottom";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_background_type";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_background_size";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_background_position";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_background_repeat";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_background_attachment";
  DROP TYPE "public"."enum__pages_v_blocks_mascot_grid_background_text_tone";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_header_direction";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_justify_content";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_align_items";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_columns";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_width";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_gap";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_header_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_padding_top";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_layout_padding_bottom";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_background_type";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_background_size";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_background_position";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_background_repeat";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_background_attachment";
  DROP TYPE "public"."enum__pages_v_blocks_pathway_cards_background_text_tone";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_cards_tone";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_header_direction";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_justify_content";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_align_items";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_columns";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_width";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_gap";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_header_spacing";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_padding_top";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_layout_padding_bottom";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_divider_position";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_divider_colour";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_background_type";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_background_size";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_background_position";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_background_repeat";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_background_attachment";
  DROP TYPE "public"."enum__pages_v_blocks_pricing_cards_background_text_tone";
  DROP TYPE "public"."enum_home_blocks_hero_divider_position";
  DROP TYPE "public"."enum_home_blocks_hero_divider_colour";
  DROP TYPE "public"."enum_home_blocks_rich_text_divider_position";
  DROP TYPE "public"."enum_home_blocks_rich_text_divider_colour";
  DROP TYPE "public"."enum_home_blocks_text_media_divider_position";
  DROP TYPE "public"."enum_home_blocks_text_media_divider_colour";
  DROP TYPE "public"."enum_home_blocks_featured_video_divider_position";
  DROP TYPE "public"."enum_home_blocks_featured_video_divider_colour";
  DROP TYPE "public"."enum_home_blocks_video_row_divider_position";
  DROP TYPE "public"."enum_home_blocks_video_row_divider_colour";
  DROP TYPE "public"."enum_home_blocks_announcements_divider_position";
  DROP TYPE "public"."enum_home_blocks_announcements_divider_colour";
  DROP TYPE "public"."enum_home_blocks_programs_divider_position";
  DROP TYPE "public"."enum_home_blocks_programs_divider_colour";
  DROP TYPE "public"."enum_home_blocks_faq_divider_position";
  DROP TYPE "public"."enum_home_blocks_faq_divider_colour";
  DROP TYPE "public"."enum_home_blocks_testimonials_divider_position";
  DROP TYPE "public"."enum_home_blocks_testimonials_divider_colour";
  DROP TYPE "public"."enum_home_blocks_logo_strip_divider_position";
  DROP TYPE "public"."enum_home_blocks_logo_strip_divider_colour";
  DROP TYPE "public"."enum_home_blocks_schools_partners_divider_position";
  DROP TYPE "public"."enum_home_blocks_schools_partners_divider_colour";
  DROP TYPE "public"."enum_home_blocks_newsletter_cta_divider_position";
  DROP TYPE "public"."enum_home_blocks_newsletter_cta_divider_colour";
  DROP TYPE "public"."enum_home_blocks_contact_form_divider_position";
  DROP TYPE "public"."enum_home_blocks_contact_form_divider_colour";
  DROP TYPE "public"."enum_home_blocks_coming_soon_divider_position";
  DROP TYPE "public"."enum_home_blocks_coming_soon_divider_colour";
  DROP TYPE "public"."enum_home_blocks_cta_banner_divider_position";
  DROP TYPE "public"."enum_home_blocks_cta_banner_divider_colour";
  DROP TYPE "public"."enum_home_blocks_marquee_layout_width";
  DROP TYPE "public"."enum_home_blocks_marquee_layout_padding_top";
  DROP TYPE "public"."enum_home_blocks_marquee_layout_padding_bottom";
  DROP TYPE "public"."enum_home_blocks_marquee_divider_position";
  DROP TYPE "public"."enum_home_blocks_marquee_divider_colour";
  DROP TYPE "public"."enum_home_blocks_marquee_background_type";
  DROP TYPE "public"."enum_home_blocks_marquee_background_size";
  DROP TYPE "public"."enum_home_blocks_marquee_background_position";
  DROP TYPE "public"."enum_home_blocks_marquee_background_repeat";
  DROP TYPE "public"."enum_home_blocks_marquee_background_attachment";
  DROP TYPE "public"."enum_home_blocks_marquee_background_text_tone";
  DROP TYPE "public"."enum_home_blocks_steps_grid_cards_tone";
  DROP TYPE "public"."enum_home_blocks_steps_grid_layout_header_direction";
  DROP TYPE "public"."enum_home_blocks_steps_grid_layout_justify_content";
  DROP TYPE "public"."enum_home_blocks_steps_grid_layout_align_items";
  DROP TYPE "public"."enum_home_blocks_steps_grid_layout_columns";
  DROP TYPE "public"."enum_home_blocks_steps_grid_layout_width";
  DROP TYPE "public"."enum_home_blocks_steps_grid_layout_gap";
  DROP TYPE "public"."enum_home_blocks_steps_grid_layout_header_spacing";
  DROP TYPE "public"."enum_home_blocks_steps_grid_layout_padding_top";
  DROP TYPE "public"."enum_home_blocks_steps_grid_layout_padding_bottom";
  DROP TYPE "public"."enum_home_blocks_steps_grid_divider_position";
  DROP TYPE "public"."enum_home_blocks_steps_grid_divider_colour";
  DROP TYPE "public"."enum_home_blocks_steps_grid_background_type";
  DROP TYPE "public"."enum_home_blocks_steps_grid_background_size";
  DROP TYPE "public"."enum_home_blocks_steps_grid_background_position";
  DROP TYPE "public"."enum_home_blocks_steps_grid_background_repeat";
  DROP TYPE "public"."enum_home_blocks_steps_grid_background_attachment";
  DROP TYPE "public"."enum_home_blocks_steps_grid_background_text_tone";
  DROP TYPE "public"."enum_home_blocks_subjects_list_items_tone";
  DROP TYPE "public"."enum_home_blocks_subjects_list_layout_direction";
  DROP TYPE "public"."enum_home_blocks_subjects_list_layout_width";
  DROP TYPE "public"."enum_home_blocks_subjects_list_layout_gap";
  DROP TYPE "public"."enum_home_blocks_subjects_list_layout_header_spacing";
  DROP TYPE "public"."enum_home_blocks_subjects_list_layout_padding_top";
  DROP TYPE "public"."enum_home_blocks_subjects_list_layout_padding_bottom";
  DROP TYPE "public"."enum_home_blocks_subjects_list_divider_position";
  DROP TYPE "public"."enum_home_blocks_subjects_list_divider_colour";
  DROP TYPE "public"."enum_home_blocks_subjects_list_background_type";
  DROP TYPE "public"."enum_home_blocks_subjects_list_background_size";
  DROP TYPE "public"."enum_home_blocks_subjects_list_background_position";
  DROP TYPE "public"."enum_home_blocks_subjects_list_background_repeat";
  DROP TYPE "public"."enum_home_blocks_subjects_list_background_attachment";
  DROP TYPE "public"."enum_home_blocks_subjects_list_background_text_tone";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_cards_tone";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_cards_mascot_asset";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_layout_header_direction";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_layout_justify_content";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_layout_align_items";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_layout_columns";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_layout_width";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_layout_gap";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_layout_header_spacing";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_layout_padding_top";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_layout_padding_bottom";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_divider_position";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_divider_colour";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_background_type";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_background_size";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_background_position";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_background_repeat";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_background_attachment";
  DROP TYPE "public"."enum_home_blocks_mascot_grid_background_text_tone";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_layout_header_direction";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_layout_justify_content";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_layout_align_items";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_layout_columns";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_layout_width";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_layout_gap";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_layout_header_spacing";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_layout_padding_top";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_layout_padding_bottom";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_divider_position";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_divider_colour";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_background_type";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_background_size";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_background_position";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_background_repeat";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_background_attachment";
  DROP TYPE "public"."enum_home_blocks_pathway_cards_background_text_tone";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_cards_tone";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_layout_header_direction";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_layout_justify_content";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_layout_align_items";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_layout_columns";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_layout_width";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_layout_gap";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_layout_header_spacing";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_layout_padding_top";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_layout_padding_bottom";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_divider_position";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_divider_colour";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_background_type";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_background_size";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_background_position";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_background_repeat";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_background_attachment";
  DROP TYPE "public"."enum_home_blocks_pricing_cards_background_text_tone";
  DROP TYPE "public"."enum__home_v_blocks_hero_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_hero_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_rich_text_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_rich_text_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_text_media_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_text_media_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_featured_video_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_featured_video_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_video_row_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_video_row_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_announcements_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_announcements_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_programs_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_programs_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_faq_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_faq_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_testimonials_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_testimonials_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_logo_strip_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_logo_strip_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_schools_partners_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_schools_partners_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_newsletter_cta_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_newsletter_cta_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_contact_form_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_contact_form_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_coming_soon_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_coming_soon_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_cta_banner_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_cta_banner_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_marquee_layout_width";
  DROP TYPE "public"."enum__home_v_blocks_marquee_layout_padding_top";
  DROP TYPE "public"."enum__home_v_blocks_marquee_layout_padding_bottom";
  DROP TYPE "public"."enum__home_v_blocks_marquee_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_marquee_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_marquee_background_type";
  DROP TYPE "public"."enum__home_v_blocks_marquee_background_size";
  DROP TYPE "public"."enum__home_v_blocks_marquee_background_position";
  DROP TYPE "public"."enum__home_v_blocks_marquee_background_repeat";
  DROP TYPE "public"."enum__home_v_blocks_marquee_background_attachment";
  DROP TYPE "public"."enum__home_v_blocks_marquee_background_text_tone";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_cards_tone";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_layout_header_direction";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_layout_justify_content";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_layout_align_items";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_layout_columns";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_layout_width";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_layout_gap";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_layout_header_spacing";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_layout_padding_top";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_layout_padding_bottom";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_background_type";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_background_size";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_background_position";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_background_repeat";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_background_attachment";
  DROP TYPE "public"."enum__home_v_blocks_steps_grid_background_text_tone";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_items_tone";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_layout_direction";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_layout_width";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_layout_gap";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_layout_header_spacing";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_layout_padding_top";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_layout_padding_bottom";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_background_type";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_background_size";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_background_position";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_background_repeat";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_background_attachment";
  DROP TYPE "public"."enum__home_v_blocks_subjects_list_background_text_tone";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_cards_tone";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_cards_mascot_asset";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_layout_header_direction";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_layout_justify_content";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_layout_align_items";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_layout_columns";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_layout_width";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_layout_gap";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_layout_header_spacing";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_layout_padding_top";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_layout_padding_bottom";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_background_type";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_background_size";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_background_position";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_background_repeat";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_background_attachment";
  DROP TYPE "public"."enum__home_v_blocks_mascot_grid_background_text_tone";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_layout_header_direction";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_layout_justify_content";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_layout_align_items";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_layout_columns";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_layout_width";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_layout_gap";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_layout_header_spacing";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_layout_padding_top";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_layout_padding_bottom";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_background_type";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_background_size";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_background_position";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_background_repeat";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_background_attachment";
  DROP TYPE "public"."enum__home_v_blocks_pathway_cards_background_text_tone";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_cards_tone";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_layout_header_direction";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_layout_justify_content";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_layout_align_items";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_layout_columns";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_layout_width";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_layout_gap";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_layout_header_spacing";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_layout_padding_top";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_layout_padding_bottom";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_divider_position";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_divider_colour";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_background_type";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_background_size";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_background_position";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_background_repeat";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_background_attachment";
  DROP TYPE "public"."enum__home_v_blocks_pricing_cards_background_text_tone";`)
}
