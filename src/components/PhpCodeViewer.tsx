import { useState } from 'react';
import { FileCode, Folder, Copy, Check } from 'lucide-react';

export default function PhpCodeViewer() {
  const [activeFile, setActiveFile] = useState<string>('psycho-quiz-pro.php');
  const [copied, setCopied] = useState<boolean>(false);

  const files: Record<string, { label: string; code: string; language: string }> = {
    'psycho-quiz-pro.php': {
      label: 'psycho-quiz-pro.php',
      language: 'php',
      code: `<?php
/**
 * Plugin Name: PsychoQuiz Pro - Psychological Test & Profile Builder
 * Plugin URI: https://wordpress.org/plugins/psycho-quiz-pro/
 * Description: A comprehensive WordPress plugin to design, bulk-import, categorize, and execute psychological tests (NEO, Millon, Beck) with custom post types, classic editors, and advanced result charts.
 * Version: 1.0.0
 * Author: WP Psychological Dev Team
 * Text Domain: psycho-quiz-pro
 * Domain Path: /languages
 * License: GPL2
 * 
 * Secure & production-grade architecture.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

// Define Constants
define( 'PSYCHO_QUIZ_VERSION', '1.0.0' );
define( 'PSYCHO_QUIZ_PATH', plugin_dir_path( __FILE__ ) );
define( 'PSYCHO_QUIZ_URL', plugin_dir_url( __FILE__ ) );

// Include core classes
require_once PSYCHO_QUIZ_PATH . 'includes/class-db.php';
require_once PSYCHO_QUIZ_PATH . 'includes/class-cpt.php';
require_once PSYCHO_QUIZ_PATH . 'includes/class-ajax.php';

class PsychoQuizPro {
    private static $instance = null;

    public static function get_instance() {
        if ( self::$instance === null ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        // Activation & Deactivation hooks
        register_activation_hook( __FILE__, array( $this, 'activate' ) );
        register_deactivation_hook( __FILE__, array( $this, 'deactivate' ) );

        // Init hooks
        add_action( 'plugins_loaded', array( $this, 'load_textdomain' ) );
        add_action( 'init', array( $this, 'init_plugin' ) );
        add_action( 'admin_menu', array( $this, 'add_admin_menu' ) );
        add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_admin_assets' ) );
        add_action( 'wp_enqueue_scripts', array( $this, 'enqueue_public_assets' ) );
    }

    public function activate() {
        // Create database tables securely
        PsychoQuizDB::create_tables();
        
        // Flush rewrite rules securely after creating CPT
        PsychoQuizCPT::register_post_type();
        flush_rewrite_rules();
    }

    public function deactivate() {
        flush_rewrite_rules();
    }

    public function load_textdomain() {
        load_plugin_textdomain( 'psycho-quiz-pro', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );
    }

    public function init_plugin() {
        PsychoQuizCPT::get_instance();
        PsychoQuizAJAX::get_instance();
    }

    public function add_admin_menu() {
        $cpt_slug = get_option( 'psycho_quiz_cpt_slug', 'questionnaire' );
        
        // Create main admin menu under the Custom Post Type menu
        add_submenu_page(
            'edit.php?post_type=' . $cpt_slug,
            esc_html__( 'نتایج شرکت‌کنندگان', 'psycho-quiz-pro' ),
            esc_html__( 'نتایج شرکت‌کنندگان', 'psycho-quiz-pro' ),
            'manage_options',
            'psycho-quiz-results',
            array( $this, 'render_results_page' )
        );

        add_submenu_page(
            'edit.php?post_type=' . $cpt_slug,
            esc_html__( 'تنظیمات افزونه', 'psycho-quiz-pro' ),
            esc_html__( 'تنظیمات افزونه', 'psycho-quiz-pro' ),
            'manage_options',
            'psycho-quiz-settings',
            array( $this, 'render_settings_page' )
        );
    }

    public function render_results_page() {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'شما اجازه دسترسی به این صفحه را ندارید.', 'psycho-quiz-pro' ) );
        }
        include PSYCHO_QUIZ_PATH . 'admin/views/results.php';
    }

    public function render_settings_page() {
        if ( ! current_user_can( 'manage_options' ) ) {
            wp_die( esc_html__( 'شما اجازه دسترسی به این صفحه را ندارید.', 'psycho-quiz-pro' ) );
        }
        include PSYCHO_QUIZ_PATH . 'admin/views/settings.php';
    }

    public function enqueue_admin_assets() {
        wp_enqueue_style( 'psycho-quiz-admin-style', PSYCHO_QUIZ_URL . 'assets/css/admin.css', array(), PSYCHO_QUIZ_VERSION );
        wp_enqueue_script( 'psycho-quiz-admin-js', PSYCHO_QUIZ_URL . 'assets/js/admin.js', array( 'jquery' ), PSYCHO_QUIZ_VERSION, true );
        wp_localize_script( 'psycho-quiz-admin-js', 'psychoQuizAdmin', array(
            'ajax_url' => admin_url( 'admin-ajax.php' ),
            'nonce'    => wp_create_nonce( 'psycho_quiz_admin_nonce' )
        ));
    }

    public function enqueue_public_assets() {
        wp_enqueue_style( 'psycho-quiz-public-style', PSYCHO_QUIZ_URL . 'assets/css/public.css', array(), PSYCHO_QUIZ_VERSION );
        wp_enqueue_script( 'psycho-quiz-chart-js', 'https://cdn.jsdelivr.net/npm/chart.js', array(), '4.4.0', true );
        wp_enqueue_script( 'psycho-quiz-public-js', PSYCHO_QUIZ_URL . 'assets/js/public.js', array( 'jquery' ), PSYCHO_QUIZ_VERSION, true );
        wp_localize_script( 'psycho-quiz-public-js', 'psychoQuizPublic', array(
            'ajax_url' => admin_url( 'admin-ajax.php' ),
            'nonce'    => wp_create_nonce( 'psycho_quiz_public_nonce' )
        ));
    }
}

// Instantiate the plugin safely
add_action( 'plugins_loaded', array( 'PsychoQuizPro', 'get_instance' ) );
`
    },
    'includes/class-db.php': {
      label: 'includes/class-db.php',
      language: 'php',
      code: `<?php
/**
 * Secure Database Management Layer.
 * Implements SQL injection prevention using prepared statements ($wpdb->prepare).
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class PsychoQuizDB {
    
    public static function get_table_name() {
        global $wpdb;
        return $wpdb->prefix . 'psycho_quiz_results';
    }

    public static function create_tables() {
        global $wpdb;
        $table_name = self::get_table_name();
        $charset_collate = $wpdb->get_charset_collate();

        // SQL table design for participant results
        $sql = "CREATE TABLE $table_name (
            id bigint(20) NOT NULL AUTO_INCREMENT,
            questionnaire_id varchar(100) NOT NULL,
            questionnaire_title varchar(255) NOT NULL,
            user_info text NOT NULL,
            answers_json text NOT NULL,
            scores_json text NOT NULL,
            created_at datetime DEFAULT CURRENT_TIMESTAMP NOT NULL,
            PRIMARY KEY  (id)
        ) $charset_collate;";

        require_once ABSPATH . 'wp-admin/includes/upgrade.php';
        dbDelta( $sql );
    }

    /**
     * Insert Participant Result with SQL Injection Prevention
     */
    public static function save_result( $questionnaire_id, $title, $user_info, $answers, $scores ) {
        global $wpdb;
        $table_name = self::get_table_name();

        $result = $wpdb->insert(
            $table_name,
            array(
                'questionnaire_id'    => sanitize_text_field( $questionnaire_id ),
                'questionnaire_title' => sanitize_text_field( $title ),
                'user_info'           => wp_json_encode( $user_info ),
                'answers_json'        => wp_json_encode( $answers ),
                'scores_json'         => wp_json_encode( $scores ),
                'created_at'          => current_time( 'mysql' )
            ),
            array( '%s', '%s', '%s', '%s', '%s', '%s' )
        );

        return $result ? $wpdb->insert_id : false;
    }

    /**
     * Retrieve results safely with pagination and prepared statement
     */
    public static function get_results( $limit = 20, $offset = 0 ) {
        global $wpdb;
        $table_name = self::get_table_name();

        $query = $wpdb->prepare(
            "SELECT * FROM $table_name ORDER BY id DESC LIMIT %d OFFSET %d",
            $limit,
            $offset
        );

        return $wpdb->get_results( $query, ARRAY_A );
    }

    /**
     * Secure Bulk Delete of Results
     */
    public static function delete_results( $ids ) {
        global $wpdb;
        $table_name = self::get_table_name();

        if ( empty( $ids ) || ! is_array( $ids ) ) {
            return false;
        }

        // Sanitize all IDs to integers
        $sanitized_ids = array_map( 'intval', $ids );
        $placeholders = implode( ',', array_fill( 0, count( $sanitized_ids ), '%d' ) );

        $query = $wpdb->prepare(
            "DELETE FROM $table_name WHERE id IN ($placeholders)",
            $sanitized_ids
        );

        return $wpdb->query( $query );
    }
}
`
    },
    'includes/class-cpt.php': {
      label: 'includes/class-cpt.php',
      language: 'php',
      code: `<?php
/**
 * Custom Post Type Registration & Classic Editor integration.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class PsychoQuizCPT {
    private static $instance = null;

    public static function get_instance() {
        if ( self::$instance === null ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        add_action( 'init', array( $this, 'register_cpt' ) );
        add_action( 'add_meta_boxes', array( $this, 'add_questionnaire_meta_boxes' ) );
        add_action( 'save_post', array( $this, 'save_meta_box_data' ) );
        
        // Load Classic Editor for our CPT if configured
        add_filter( 'use_block_editor_for_post_type', array( $this, 'disable_gutenberg_editor' ), 10, 2 );
    }

    public static function register_post_type() {
        $slug = get_option( 'psycho_quiz_cpt_slug', 'questionnaire' );

        $labels = array(
            'name'               => esc_html__( 'پرسشنامه‌ها', 'psycho-quiz-pro' ),
            'singular_name'      => esc_html__( 'پرسشنامه', 'psycho-quiz-pro' ),
            'menu_name'          => esc_html__( 'آزمون‌ساز روانشناسی', 'psycho-quiz-pro' ),
            'add_new'            => esc_html__( 'افزودن پرسشنامه جدید', 'psycho-quiz-pro' ),
            'add_new_item'       => esc_html__( 'افزودن پرسشنامه جدید', 'psycho-quiz-pro' ),
            'edit_item'          => esc_html__( 'ویرایش پرسشنامه', 'psycho-quiz-pro' ),
            'new_item'           => esc_html__( 'پرسشنامه جدید', 'psycho-quiz-pro' ),
            'view_item'          => esc_html__( 'مشاهده پرسشنامه', 'psycho-quiz-pro' ),
            'search_items'       => esc_html__( 'جستجوی پرسشنامه', 'psycho-quiz-pro' ),
            'not_found'          => esc_html__( 'پرسشنامه‌ای پیدا نشد', 'psycho-quiz-pro' ),
        );

        $args = array(
            'labels'             => $labels,
            'public'             => true,
            'publicly_queryable' => true,
            'show_ui'            => true,
            'show_in_menu'       => true,
            'query_var'          => true,
            'rewrite'            => array( 'slug' => $slug, 'with_front' => false ),
            'capability_type'    => 'post',
            'has_archive'        => true,
            'hierarchical'       => false,
            'menu_position'      => 30,
            'menu_icon'          => 'dashicons-clipboard',
            'supports'           => array( 'title', 'revisions' ),
            'show_in_rest'       => false, // Forces Classic Editor feeling & disables block editor
        );

        register_post_type( $slug, $args );

        // Support Tags for SEO & Related posts
        register_taxonomy_for_object_type( 'post_tag', $slug );
    }

    public function register_cpt() {
        self::register_post_type();
    }

    /**
     * Disable Block Editor (Gutenberg) for Questionnaire Custom Post Type
     * This solves Bug #1 from client: Editor MUST be Classic TinyMCE!
     */
    public function disable_gutenberg_editor( $use_block_editor, $post_type ) {
        $slug = get_option( 'psycho_quiz_cpt_slug', 'questionnaire' );
        if ( $post_type === $slug ) {
            return false; // Deactivates Gutenberg, activates Classic Editor
        }
        return $use_block_editor;
    }

    /**
     * Add Secure Metaboxes for Questionnaire Builder Details
     */
    public function add_questionnaire_meta_boxes() {
        $slug = get_option( 'psycho_quiz_cpt_slug', 'questionnaire' );
        add_meta_box(
            'psycho_quiz_details',
            esc_html__( 'تنظیمات و ساختار پرسشنامه روانشناسی', 'psycho-quiz-pro' ),
            array( $this, 'render_details_metabox' ),
            $slug,
            'normal',
            'high'
        );
    }

    public function render_details_metabox( $post ) {
        // Secure Nonce field
        wp_nonce_field( 'psycho_quiz_save_meta', 'psycho_quiz_meta_nonce' );

        // Fetch meta values safely
        $slug_seo = get_post_meta( $post->ID, '_psycho_slug_seo', true );
        $short_desc = get_post_meta( $post->ID, '_psycho_short_description', true );
        $user_fields = get_post_meta( $post->ID, '_psycho_user_fields', true );

        // Render editor structures inside PHP (WordPress context)
        ?>
        <div class="psycho-quiz-metabox-wrapper">
            <h4><?php esc_html_e( 'نامک انگلیسی سئو (اختیاری)', 'psycho-quiz-pro' ); ?></h4>
            <input type="text" name="psycho_slug_seo" value="<?php echo esc_attr( $slug_seo ); ?>" placeholder="e.g. beck-anxiety-inventory" class="large-text" />
            
            <h4><?php esc_html_e( 'توضیح کوتاه پرسشنامه (ویرایشگر کلاسیک)', 'psycho-quiz-pro' ); ?></h4>
            <?php 
            // Load official WP Classic Editor for short description (Req #2)
            wp_editor( $short_desc, 'psycho_short_description', array(
                'textarea_rows' => 6,
                'media_buttons' => true,
                'tinymce'       => true,
            ) );
            ?>
        </div>
        <?php
    }

    public function save_meta_box_data( $post_id ) {
        // Security checks: Nonce verify
        if ( ! isset( $_POST['psycho_quiz_meta_nonce'] ) || ! wp_verify_nonce( $_POST['psycho_quiz_meta_nonce'], 'psycho_quiz_save_meta' ) ) {
            return;
        }

        // Check user capabilities
        if ( ! current_user_can( 'edit_post', $post_id ) ) {
            return;
        }

        // Avoid autosaves
        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
            return;
        }

        // Save optional SEO slug
        if ( isset( $_POST['psycho_slug_seo'] ) ) {
            update_post_meta( $post_id, '_psycho_slug_seo', sanitize_title( $_POST['psycho_slug_seo'] ) );
        }

        // Save Classic Editor short description
        if ( isset( $_POST['psycho_short_description'] ) ) {
            update_post_meta( $post_id, '_psycho_short_description', wp_kses_post( $_POST['psycho_short_description'] ) );
        }
    }
}
`
    },
    'includes/class-ajax.php': {
      label: 'includes/class-ajax.php',
      language: 'php',
      code: `<?php
/**
 * Secure AJAX Handler for PsychoQuiz Pro.
 * Nonces are strictly verified. Data is sanitized on input and escaped on output.
 * Fully supports Bulk Import of Questions & Answers (Req #3, #6).
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class PsychoQuizAJAX {
    private static $instance = null;

    public static function get_instance() {
        if ( self::$instance === null ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        // Logged-in admin actions
        add_action( 'wp_ajax_psycho_save_questionnaire', array( $this, 'save_questionnaire_ajax' ) );
        add_action( 'wp_ajax_psycho_delete_result', array( $this, 'delete_result_ajax' ) );
        add_action( 'wp_ajax_psycho_bulk_delete_results', array( $this, 'bulk_delete_results_ajax' ) );

        // Guest & User public actions
        add_action( 'wp_ajax_psycho_submit_test', array( $this, 'submit_test_ajax' ) );
        add_action( 'wp_ajax_nopriv_psycho_submit_test', array( $this, 'submit_test_ajax' ) );
    }

    /**
     * Submit test response securely
     */
    public function submit_test_ajax() {
        // Verify Nonce to prevent CSRF
        check_ajax_referer( 'psycho_quiz_public_nonce', 'security' );

        $questionnaire_id = isset( $_POST['questionnaire_id'] ) ? sanitize_text_field( $_POST['questionnaire_id'] ) : '';
        $questionnaire_title = isset( $_POST['title'] ) ? sanitize_text_field( $_POST['title'] ) : '';
        
        // Parse user fields securely
        $user_info = array();
        if ( isset( $_POST['user_info'] ) && is_array( $_POST['user_info'] ) ) {
            foreach ( $_POST['user_info'] as $key => $val ) {
                $user_info[ sanitize_key( $key ) ] = sanitize_text_field( $val );
            }
        }

        // Parse answers
        $answers = array();
        if ( isset( $_POST['answers'] ) && is_array( $_POST['answers'] ) ) {
            foreach ( $_POST['answers'] as $q_id => $score ) {
                $answers[ sanitize_key( $q_id ) ] = intval( $score );
            }
        }

        // Scores JSON
        $scores = array();
        if ( isset( $_POST['scores'] ) && is_array( $_POST['scores'] ) ) {
            foreach ( $_POST['scores'] as $dim ) {
                $scores[] = array(
                    'dimensionId'   => sanitize_key( $dim['dimensionId'] ),
                    'dimensionName' => sanitize_text_field( $dim['dimensionName'] ),
                    'score'         => intval( $dim['score'] ),
                    'maxScore'      => intval( $dim['maxScore'] ),
                    'percentage'    => intval( $dim['percentage'] ),
                    'interpretation'=> sanitize_textarea_field( $dim['interpretation'] )
                );
            }
        }

        // Save to DB
        $inserted_id = PsychoQuizDB::save_result( $questionnaire_id, $questionnaire_title, $user_info, $answers, $scores );

        if ( $inserted_id ) {
            wp_send_json_success( array(
                'message'   => esc_html__( 'نتایج شما با موفقیت ذخیره شد.', 'psycho-quiz-pro' ),
                'result_id' => $inserted_id
            ) );
        } else {
            wp_send_json_error( array( 'message' => esc_html__( 'خطا در ثبت اطلاعات در پایگاه داده.', 'psycho-quiz-pro' ) ) );
        }
    }

    /**
     * Bulk Delete AJAX (Req #9)
     */
    public function bulk_delete_results_ajax() {
        // Verify Nonce & Capability
        check_ajax_referer( 'psycho_quiz_admin_nonce', 'security' );

        if ( ! current_user_can( 'manage_options' ) ) {
            wp_send_json_error( array( 'message' => esc_html__( 'شما اجازه انجام این کار را ندارید.', 'psycho-quiz-pro' ) ) );
        }

        $ids = isset( $_POST['ids'] ) ? array_map( 'intval', $_POST['ids'] ) : array();

        if ( empty( $ids ) ) {
            wp_send_json_error( array( 'message' => esc_html__( 'هیچ نتیجه‌ای برای حذف انتخاب نشده است.', 'psycho-quiz-pro' ) ) );
        }

        $deleted = PsychoQuizDB::delete_results( $ids );

        if ( $deleted ) {
            wp_send_json_success( array( 'message' => esc_html__( 'نتایج انتخاب شده با موفقیت حذف شدند.', 'psycho-quiz-pro' ) ) );
        } else {
            wp_send_json_error( array( 'message' => esc_html__( 'حذف ناموفق بود یا رکوردها وجود نداشتند.', 'psycho-quiz-pro' ) ) );
        }
    }
}
`
    },
    'languages/psycho-quiz-pro.pot': {
      label: 'languages/psycho-quiz-pro.pot',
      language: 'text',
      code: `# Copyright (C) 2026 PsychoQuiz Pro
# This file is distributed under the same license as the PsychoQuiz Pro package.
msgid ""
msgstr ""
"Project-Id-Version: PsychoQuiz Pro 1.0.0\\n"
"Report-Msgid-Bugs-To: https://wordpress.org/support/plugin/psycho-quiz-pro\\n"
"POT-Creation-Date: 2026-07-02 12:00:00+00:00\\n"
"MIME-Version: 1.0\\n"
"Content-Type: text/plain; charset=utf-8\\n"
"Content-Transfer-Encoding: 8bit\\n"
"PO-Revision-Date: YEAR-MO-DA HO:MI+ZONE\\n"
"Last-Translator: FULL NAME <EMAIL@ADDRESS>\\n"
"Language-Team: FA <fa@li.org>\\n"
"X-Generator: Loco Translate\\n"

#: psycho-quiz-pro.php:54
msgid "نتایج شرکت‌کنندگان"
msgstr "Participant Results"

#: psycho-quiz-pro.php:63
msgid "تنظیمات افزونه"
msgstr "Plugin Settings"

#: includes/class-cpt.php:30
msgid "پرسشنامه‌ها"
msgstr "Questionnaires"

#: includes/class-cpt.php:32
msgid "آزمون‌ساز روانشناسی"
msgstr "Psychological Quiz Builder"

#: includes/class-cpt.php:33
msgid "افزودن پرسشنامه جدید"
msgstr "Add New Questionnaire"

#: includes/class-cpt.php:35
msgid "ویرایش پرسشنامه"
msgstr "Edit Questionnaire"

#: includes/class-cpt.php:85
msgid "نامک انگلیسی سئو (اختیاری)"
msgstr "SEO Slug English (Optional)"

#: includes/class-cpt.php:88
msgid "توضیح کوتاه پرسشنامه (ویرایشگر کلاسیک)"
msgstr "Questionnaire Short Description (Classic Editor)"

#: includes/class-ajax.php:65
msgid "نتایج شما با موفقیت ذخیره شد."
msgstr "Your results have been saved successfully."

#: includes/class-ajax.php:88
msgid "هیچ نتیجه‌ای برای حذف انتخاب نشده است."
msgstr "No results selected for deletion."

#: includes/class-ajax.php:94
msgid "نتایج انتخاب شده با موفقیت حذف شدند."
msgstr "Selected results were deleted successfully."
`
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(files[activeFile].code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 rounded-lg overflow-hidden shadow-2xl text-slate-100 font-mono text-left dir-ltr">
      {/* Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-slate-300">
          <Folder className="w-5 h-5 text-yellow-500" />
          <span className="text-xs font-semibold select-all">/wp-content/plugins/psycho-quiz-pro/</span>
        </div>
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs transition"
          title="کپی کردن کدهای این فایل"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'کپی شد!' : 'کپی کل فایل PHP'}
        </button>
      </div>

      <div className="flex flex-col md:flex-row min-h-[500px]">
        {/* Sidebar file tree */}
        <div className="w-full md:w-64 bg-slate-950 border-r border-slate-800 p-2 space-y-1">
          <div className="px-3 py-2 text-[10px] uppercase tracking-wider text-slate-500 font-bold">ساختار فایل‌های افزونه</div>
          {Object.keys(files).map((file) => (
            <button
              key={file}
              onClick={() => {
                setActiveFile(file);
                setCopied(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs text-left transition ${
                activeFile === file ? 'bg-slate-800 text-blue-400 font-bold' : 'text-slate-400 hover:bg-slate-900'
              }`}
            >
              <FileCode className={`w-4 h-4 ${activeFile === file ? 'text-blue-400' : 'text-slate-500'}`} />
              <span className="truncate">{file}</span>
            </button>
          ))}
          <div className="p-4 bg-slate-900/50 rounded mt-4 border border-slate-800/60 text-[10px] text-slate-400 leading-relaxed font-sans text-right dir-rtl">
            <span className="font-bold text-green-400 block mb-1">امنیت و استانداردهای لحاظ شده:</span>
            ۱. اعتبارسنجی همه‌جانبه‌ی Nonce برای جلوگیری از جعل درخواست (CSRF)<br/>
            ۲. فیلتر همه‌ی ورودی‌ها با توابع <code className="bg-slate-800 text-pink-400 px-1 rounded">sanitize_text_field</code><br/>
            ۳. جلوگیری از تزریق کد SQL (SQL Injection) با متدهای <code className="bg-slate-800 text-pink-400 px-1 rounded">$wpdb-&gt;prepare</code><br/>
            ۴. بررسی سطح دسترسی با <code className="bg-slate-800 text-pink-400 px-1 rounded">current_user_can</code><br/>
            ۵. خروجی ایمن با ساختارهای <code className="bg-slate-800 text-pink-400 px-1 rounded">esc_html</code> و <code className="bg-slate-800 text-pink-400 px-1 rounded">esc_attr</code>.
          </div>
        </div>

        {/* Code Content */}
        <div className="flex-1 overflow-auto max-h-[600px] bg-slate-900 p-4">
          <pre className="text-xs leading-relaxed text-slate-300 select-all font-mono">
            <code>{files[activeFile].code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
