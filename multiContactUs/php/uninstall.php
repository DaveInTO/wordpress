<?php
// Runs when the plugin is deleted from the WordPress admin: remove everything it created.
if (!defined('WP_UNINSTALL_PLUGIN')) {
	exit;
}

global $wpdb;
$wpdb->query("DROP TABLE IF EXISTS {$wpdb->prefix}yummy_push_subscriptions");

foreach ([
	'yummy_contact_email',
	'yummy_contact_phone',
	'yummy_contact_copy_email',
	'yummy_vapid_public',
	'yummy_vapid_private',
	'yummy_contact_db_version',
] as $option) {
	delete_option($option);
}
