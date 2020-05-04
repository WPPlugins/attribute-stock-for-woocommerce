<?php
namespace Mewz\Framework\Base;

use Mewz\Framework\Util\Date;
use Mewz\QueryBuilder\DB;

abstract class PostModel extends Model
{
	/** @var string The WP custom post type */
	const POST_TYPE = 'post';

	/** @var \WP_Post The post object */
	protected $post;

	/** @var static[] PostModel instances */
	protected static $instance = [];

	/** @var array Post object property mappings */
	protected static $post_props = [
		'author_id' => 'post_author',
		'comment_count' => 'comment_count',
		'comment_status' => 'comment_status',
		'content' => 'post_content',
		'content_filtered' => 'post_content_filtered',
		'created' => 'post_date',
		'created_gmt' => 'post_date_gmt',
		'excerpt' => 'post_excerpt',
		'guid' => 'guid',
		'menu_order' => 'menu_order',
		'mime_type' => 'post_mime_type',
		'modified' => 'post_modified',
		'modified_gmt' => 'post_modified_gmt',
		'parent_id' => 'post_parent',
		'password' => 'post_password',
		'ping_status' => 'ping_status',
		'pinged' => 'pinged',
		'post_type' => 'post_type',
		'slug' => 'post_name',
		'status' => 'post_status',
		'title' => 'post_title',
		'to_ping' => 'to_ping',
	];

	/**
	 * @param int|\WP_Post $id The post ID or WP_Post object
	 * @param string $context Context for accessing data ('view' = filtered values, 'edit' = raw values, 'object' = raw values + no load)
	 */
	public function __construct($id = null, $context = 'view')
	{
		if ($context === 'object' && $id instanceof \WP_Post) {
			$id = $id->ID;
		}

		$this->context = $context;
		$this->set_valid_props();

		if ($id) {
			if ($context === 'object') {
				$this->id = (int)$id;
			} else {
				$this->load_data($id);
			}
		}
	}

	/**
	 * @inheritDoc
	 *
	 * @param int|\WP_Post $id The post ID or WP_Post object
	 * @param string $context Context for accessing the object
	 *                        ('view' = filtered values, 'edit' = raw values, 'object' should not be used here)
	 */
	public static function instance($id = null, $context = 'view')
	{
		if (!$id) {
			return new static(null, $context);
		}

		$post_id = $id instanceof \WP_Post ? $id->ID : $id;

		if (!isset(self::$instance[$post_id])) {
			return self::$instance[$post_id] = new static($id, $context);
		}

		$instance = self::$instance[$post_id];
		$instance->context = $context;

		return $instance;
	}

	public static function get_post_prop($prop)
	{
		$prop = self::get_alias_prop($prop) ?: $prop;

		if (isset(static::$post_props[$prop])) {
			return static::$post_props[$prop];
		} elseif (in_array($prop, static::$post_props)) {
			return $prop;
		} else {
			return false;
		}
	}

	protected function set_valid_props()
	{
		foreach (self::$post_props as $prop => $key) {
			$this->valid_props[$prop] = $prop;
		}

		parent::set_valid_props();

		// don't allow changing the post type
		unset($this->valid_props['post_type']);
	}

	/**
	 * @param int|\WP_Post $post The post ID or WP_Post object
	 * @param bool $load_meta Load meta prop data along with the post data
	 *
	 * @return int|null The post ID on success, null on failure
	 */
	protected function load_data($post, $load_meta = true)
	{
		if (!$post instanceof \WP_Post) {
			$post = \WP_Post::get_instance($post);
		}

		if (!$post || $post->post_type !== static::POST_TYPE) {
			return null;
		}

		$this->id = $post->ID;

		if ($post->post_status === 'auto-draft') {
			return null;
		}

		$this->post = $post;

		if ($load_meta && $this->data && $metadata = get_metadata('post', $this->id)) {
			foreach ($this->data as $prop => $value) {
				if (!isset(self::$post_props[$prop]) && isset($metadata[$meta_key = '_' . $prop]) && $metadata[$meta_key][0] !== '') {
					$value = $metadata[$meta_key][0];

					if (is_bool($this->data[$prop])) {
						$this->data[$prop] = (bool)$value;
					} elseif (is_numeric($value)) {
						$this->data[$prop] = (float)$value;
					} else {
						$this->data[$prop] = maybe_unserialize($value);
					}
				}
			}
		}

		foreach (self::$post_props as $prop => $key) {
			$this->data[$prop] = $post->$key;
		}

		return $this->id;
	}

	/**
	 * Reloads the post data, and optionally the meta prop data, regardless of context.
	 *
	 * @param bool $reload_meta Whether to reload the meta prop data
	 */
	public function reload($reload_meta = true)
	{
		if ($this->id) {
			$this->load_data($this->id, $reload_meta);
		}
	}

	/**
	 * @return \WP_Post
	 */
	public function get_post()
	{
		return $this->post;
	}

	/**
	 * @return bool
	 */
	public function exists()
	{
		return $this->id > 0 && $this->post !== null;
	}

	/**
	 * @return bool
	 */
	public function is_new()
	{
		return !$this->id || !$this->post || $this->status() === 'auto-draft';
	}

	/**
	 * @see WP_Post::$post_title
	 *
	 * @return string
	 */
	public function title()
	{
		return $this->get('title');
	}

	/**
	 * @see WP_Post::$post_title
	 *
	 * @param string $value
	 */
	public function set_title($value)
	{
		$this->set('title', $value);
	}

	/**
	 * @see WP_Post::$post_name
	 *
	 * @return string
	 */
	public function slug()
	{
		return $this->get('slug');
	}

	/**
	 * @see WP_Post::$post_name
	 *
	 * @param string $value
	 */
	public function set_slug($value)
	{
		$this->set('slug', (string)$value !== '' ? sanitize_title($value) : '');
	}

	/**
	 * @see WP_Post::$post_status
	 *
	 * @return string
	 */
	public function status()
	{
		return $this->get('status');
	}

	/**
	 * Checks if the post is currently trashed.
	 *
	 * @see WP_Post::$post_status
	 *
	 * @return bool
	 */
	public function trashed()
	{
		return $this->get('status') === 'trash';
	}

	/**
	 * @see WP_Post::$post_status
	 *
	 * @param string $value
	 */
	public function set_status($value)
	{
		$this->set('status', $value);
	}

	/**
	 * @see WP_Post::$post_author
	 *
	 * @return string
	 */
	public function author_id()
	{
		return $this->get('author_id');
	}

	/**
	 * @see WP_Post::$post_author
	 *
	 * @param int $value
	 */
	public function set_author_id($value)
	{
		$this->set('author_id', (int)$value);
	}

	/**
	 * @see WP_Post::$post_date
	 *
	 * @param bool $gmt
	 * @param string $format
	 * @param string $sep
	 *
	 * @return string
	 */
	public function created($gmt = false, $format = null, $sep = null)
	{
		$date = $this->get($gmt ? 'created_gmt' : 'created');

		if ($format !== null) {
			$date = Date::format($format, $date, $sep);
		}

		return $date;
	}

	/**
	 * @see WP_Post::$post_date
	 *
	 * @param string $value
	 * @param bool $gmt
	 */
	public function set_created($value, $gmt = false)
	{
		$this->set($gmt ? 'created_gmt' : 'created', $value);
	}

	/**
	 * @see WP_Post::$post_modified
	 *
	 * @param bool $gmt
	 * @param string $format
	 * @param string $sep
	 *
	 * @return string
	 */
	public function modified($gmt = false, $format = null, $sep = null)
	{
		$date = $this->get($gmt ? 'modified_gmt' : 'modified');

		if ($format !== null) {
			$date = Date::format($format, $date, $sep);
		}

		return $date;
	}

	/**
	 * @see WP_Post::$post_modified
	 *
	 * @param string $value
	 * @param bool $gmt
	 */
	public function set_modified($value, $gmt = false)
	{
		$this->set($gmt ? 'modified_gmt' : 'modified', $value);
	}

	/**
	 * @see WP_Post::$post_content
	 *
	 * @return string
	 */
	public function content()
	{
		return $this->get('content');
	}

	/**
	 * @see WP_Post::$post_content
	 *
	 * @param string $value
	 */
	public function set_content($value)
	{
		$this->set('content', $value);
	}

	/**
	 * @see WP_Post::$post_excerpt
	 *
	 * @return string
	 */
	public function excerpt()
	{
		return $this->get('excerpt');
	}

	/**
	 * @see WP_Post::$post_excerpt
	 *
	 * @param string $value
	 */
	public function set_excerpt($value)
	{
		$this->set('excerpt', $value);
	}

	/**
	 * @see WP_Post::$guid
	 *
	 * @return string
	 */
	public function guid()
	{
		return $this->get('guid');
	}

	/**
	 * @see WP_Post::$guid
	 *
	 * @param string $value
	 */
	public function set_guid($value)
	{
		$this->set('guid', $value);
	}

	/**
	 * @see WP_Post::$menu_order
	 *
	 * @return int
	 */
	public function menu_order()
	{
		return $this->get('menu_order');
	}

	/**
	 * @see WP_Post::$menu_order
	 *
	 * @param int $value
	 */
	public function set_menu_order($value)
	{
		$this->set('menu_order', (int)$value);
	}

	/**
	 * @see WP_Post::$mime_type
	 *
	 * @return string
	 */
	public function mime_type()
	{
		return $this->get('mime_type');
	}

	/**
	 * @see WP_Post::$mime_type
	 *
	 * @param string $value
	 */
	public function set_mime_type($value)
	{
		$this->set('mime_type', $value);
	}

	/**
	 * @see WP_Post::$parent_id
	 *
	 * @return int
	 */
	public function parent_id()
	{
		return $this->get('parent_id');
	}

	/**
	 * @see WP_Post::$parent_id
	 *
	 * @param int $value
	 */
	public function set_parent_id($value)
	{
		$this->set('parent_id', (int)$value);
	}

	/**
	 * @see WP_Post::$password
	 *
	 * @return string
	 */
	public function password()
	{
		return $this->get('password');
	}

	/**
	 * @see WP_Post::$password
	 *
	 * @param string $value
	 */
	public function set_password($value)
	{
		$this->set('password', $value);
	}

	/**
	 * @see WP_Post::$ping_status
	 *
	 * @return string
	 */
	public function ping_status()
	{
		return $this->get('ping_status');
	}

	/**
	 * @see WP_Post::$ping_status
	 *
	 * @param string $value
	 */
	public function set_ping_status($value)
	{
		$this->set('ping_status', $value);
	}

	/**
	 * @see WP_Post::$pinged
	 *
	 * @return string
	 */
	public function pinged()
	{
		return $this->get('pinged');
	}

	/**
	 * @see WP_Post::$pinged
	 *
	 * @param string $value
	 */
	public function set_pinged($value)
	{
		$this->set('pinged', $value);
	}

	/**
	 * @see WP_Post::$to_ping
	 *
	 * @return string
	 */
	public function to_ping()
	{
		return $this->get('to_ping');
	}

	/**
	 * @see WP_Post::$to_ping
	 *
	 * @param string $value
	 */
	public function set_to_ping($value)
	{
		$this->set('to_ping', $value);
	}

	/**
	 * @see get_permalink()
	 *
	 * @return string|null
	 */
	public function url()
	{
	    return get_permalink($this->post);
	}

	/**
	 * @see get_edit_post_link()
	 *
	 * @param array $add_query_args
	 *
	 * @return string|null
	 */
	public function edit_url($add_query_args = [])
	{
		$url = get_edit_post_link($this->post ?: $this->id, 'raw');

		if ($add_query_args) {
			$url = add_query_arg($add_query_args, $url);
		}

		return $url;
	}

	/**
	 * @param string $action
	 * @param string|false $cap
	 *
	 * @return string|false
	 */
	public function action_url($action, $cap = 'edit_post')
	{
		$post_type_object = get_post_type_object(static::POST_TYPE);

		if (!$post_type_object || !$post_type_object->_edit_link || ($cap && !current_user_can($cap, $this->id))) {
			return false;
		}

		$url = admin_url(sprintf($post_type_object->_edit_link . '&action=' . $action, $this->id));
		$url = add_query_arg('_wpnonce', wp_create_nonce($action . '|' . static::POST_TYPE . '|' . $this->id), $url);

		return $url;
	}

	/**
	 * Saves the post via {@see wp_insert_post()} or {@see wp_update_post()} accordingly.
	 * Extra data is saved as post meta prefixed with '_'.
	 *
	 * @param bool $direct_update If true, update operation saves post data directly to database
	 *                            instead of using {@see wp_update_post()}. This should be used
	 *                            for example when saving during an admin post screen save to avoid
	 *                            multiple calls to {@see wp_update_post()} for the same post.
	 *
	 * @return int|false|null The post ID on success, false on failure, null if nothing to save
	 */
	public function save($direct_update = false)
	{
		do_action(static::hook_name('before_save'), $this);

		if (!$this->id) {
			$post_id = $this->insert();
			if (!$post_id) return $post_id;

			$this->id = $post_id;
			$operation = 'insert';
		}
		elseif ($this->prev_data) {
			$changes = $this->update($direct_update);
			if (!$changes) return $changes;

			$operation = 'update';
		}
		else return null;

		// reload the post object after update
		if ($this->context !== 'object') {
			$this->reload(false);
		}

		do_action(static::hook_name('saved'), $this, $operation, isset($changes) ? $changes : []);

		return $this->id;
	}

	/**
	 * @return int|false|null The post ID on success, false on failure, null if nothing to insert
	 */
	protected function insert()
	{
		do_action(static::hook_name('before_insert'), $this);

		$data = $this->collect_insert_data();

		if (empty($data['post'])) {
			return null;
		}

		$post_id = wp_insert_post($data['post'], true);

		if ($post_id instanceof \WP_Error) {
			return $this->error($post_id);
		}

		if ($data['meta']) {
			foreach ($data['meta'] as $key => $value) {
				if ($value !== null) {
					add_metadata('post', $post_id, $key, $value);
				}
			}
		}

		do_action(static::hook_name('inserted'), $this, $data);

		return $post_id;
	}

	/**
	 * @param bool $direct_update Save post data directly to the database
	 *
	 * @return array|false|null An array of changes on success, false on failure, null if nothing to update
	 */
	protected function update($direct_update = false)
	{
		do_action(static::hook_name('before_update'), $this, $direct_update);

		$data = $this->collect_update_data();
		$updated = false;

		if ($data['post']) {
			if ($direct_update) {
				unset($data['post']['ID']);

				$result = DB::table(DB::$wpdb->posts)->where('ID', $this->id)->update($data['post']);

				if ($result) {
					clean_post_cache($this->id);
				} else {
					$result = new \WP_Error('db_update_error', __('Could not update post in the database'), DB::$wpdb->last_error);
				}
			} else {
				$result = wp_update_post($data['post'], true);
			}

			if ($result instanceof \WP_Error) {
				return $this->error($result);
			}

			$updated = true;
		}

		if ($data['meta']) {
			foreach ($data['meta'] as $key => $value) {
				if ($value === null) {
					delete_metadata('post', $this->id, $key);
				} else {
					update_metadata('post', $this->id, $key, $value);
				}
			}

			$updated = true;
		}

		if (!$updated) return null;

		$changes = $this->get_changes();
		$this->flush_changes();

		do_action(static::hook_name('updated'), $this, $data, $changes);

		return $changes;
	}

	protected function collect_insert_data()
	{
		$data = $this->data;

		if (empty($data['status'])) {
			$data['status'] = 'publish';
		}

		$data = $this->collect_save_data($data);

		if ($data['post']) {
			$data['post'] = ['post_type' => static::POST_TYPE] + $data['post'];
		}

		return $data;
	}

	protected function collect_update_data()
	{
		$data = $this->collect_save_data($this->get_changes());

		if ($data['post']) {
			$data['post'] = ['ID' => $this->id] + $data['post'];
		}

		return $data;
	}

	protected function collect_save_data($data)
	{
		$data = apply_filters(static::hook_name('save_data'), $data, $this);
		$post = $meta = [];

		foreach ($data as $prop => $value) {
			if (isset(self::$post_props[$prop])) {
				$post[self::$post_props[$prop]] = $value;
			} else {
				$meta['_' . $prop] = is_bool($value) ? (int)$value : $value;
			}
		}

		return compact('post', 'meta');
	}

	/**
	 * Delete the post.
	 *
	 * @param bool $permanent If false, the post is moved to trash
	 *
	 * @return bool
	 */
	public function delete($permanent = false)
	{
		if (!$this->id) return false;

		if ($permanent) {
			$result = wp_delete_post($this->id, true);

			if ($result) {
				$this->id = null;
				$this->post = null;
				$this->flush_changes();
			}
		} else {
			$result = wp_trash_post($this->id);

			if ($result) {
				$this->data['status'] = 'trash';
				$this->flush_changes('status');

				if ($this->post) {
					$this->post->post_status = 'trash';
				}
			}
		}

		do_action(self::hook_name('deleted'), $this, $permanent, $result);

		return (bool)$result;
	}

	/**
	 * Moves the post to trash.
	 *
	 * @return bool
	 */
	public function trash()
	{
		return $this->delete(false);
	}

	/**
	 * Restores the post from trash.
	 *
	 * @return bool
	 */
	public function untrash()
	{
		if (!$this->id) return false;

		$prev_status = $this->meta('_wp_trash_meta_status');
		$result = wp_untrash_post($this->id);

		if ($result) {
			$this->data['status'] = $prev_status;
			$this->flush_changes('status');

			if ($this->post) {
				$this->post->post_status = $prev_status;
			}
		}

		do_action(self::hook_name('untrashed'), $this, $result);

		return (bool)$result;
	}

	/**
	 * Creates a new object from this object's data.
	 *
	 * @param array $data Extra data to bind to the copy
	 * @param string $context Context for the copy ('view' or 'edit')
	 *
	 * @return static|false
	 */
	public function duplicate($data = [], $context = 'view')
	{
		if (!$this->post) return false;

		$copy = new static(null, $context);
		$copy->data = $this->data;

		if (!isset($data['title'])) {
			$copy->set_title($this->title() . ' (' . __('Copy', 'mewz-framework') . ')');
		}

		if (!isset($data['slug'])) {
			$copy->set_slug('');
		}

		if ($data) {
			$copy->bind($data);
		}

		$copy->save();

		do_action(static::hook_name('duplicated'), $copy, $this, $data);

		return $copy;
	}

	/**
	 * Gets a meta value for this post object by key.
	 *
	 * @see get_metadata()
	 *
	 * @param string $key
	 * @param bool $single
	 *
	 * @return mixed
	 */
	public function meta($key, $single = true)
	{
		$value = get_metadata('post', $this->id, $key, $single);

		if ($single && $value === '') {
			$value = null;
		}

		return $value;
	}

	/**
	 * Gets all metadata for this post object.
	 *
	 * @see get_metadata()
	 *
	 * @param bool $include_props
	 * @param bool $unserialize
	 *
	 * @return array|false
	 */
	public function get_metadata($include_props = false, $unserialize = false)
	{
		$metadata = get_metadata('post', $this->id);

		if ($metadata) {
			if (!$include_props) {
				foreach ($metadata as $key => $meta) {
					if ($key[0] === '_') {
						unset($metadata[$key]);
					}
				}
			}

			if ($unserialize) {
				foreach ($metadata as &$meta) {
					$meta = array_map('maybe_unserialize', $meta);
				}
			}
		}

		return $metadata;
	}

	/**
	 * Wrapper for {@see add_metadata()}.
	 *
	 * @param $key
	 * @param $value
	 * @param bool $unique
	 *
	 * @return false|int
	 */
	public function add_meta($key, $value, $unique = false)
	{
		return add_metadata('post', $this->id, $key, $value, $unique);
	}

	/**
	 * Wrapper for {@see update_metadata()}.
	 *
	 * @param string $key
	 * @param mixed $value
	 * @param string $prev_value
	 *
	 * @return bool|int
	 */
	public function update_meta($key, $value, $prev_value = '')
	{
		return update_metadata('post', $this->id, $key, $value, $prev_value);
	}

	/**
	 * Wrapper for {@see metadata_exists()}.
	 *
	 * @param string $key
	 *
	 * @return bool
	 */
	public function meta_exists($key)
	{
		return metadata_exists('post', $this->id, $key);
	}

	/**
	 * Wrapper for {@see delete_metadata()}.
	 *
	 * @param string $key
	 * @param string $value
	 *
	 * @return bool
	 */
	public function delete_meta($key, $value = '')
	{
		return delete_metadata('post', $this->id, $key, $value);
	}

	/**
	 * Deletes all matching meta from all posts of this post type.
	 *
	 * @param string $key Only delete meta with this `meta_key`
	 * @param string $value Only delete meta with this `meta_value`
	 *
	 * @return int|false
	 */
	public static function delete_all_meta($key = null, $value = null)
	{
		$query = DB::table(DB::$wpdb->postmeta, 'pm')
			->join(DB::$wpdb->posts, 'p')->on('p.ID = pm.post_id')
			->where('p.post_type', static::POST_TYPE);

		if ($key !== null) {
			$query->where('pm.meta_key', $key);
		}

		if ($value !== null) {
			$query->where('pm.meta_value', $value);
		}

		if (!$post_ids = $query->distinct()->col('p.ID')) {
			return false;
		}

		if (!$deleted = $query->delete()) {
			return false;
		}

		foreach ($post_ids as $post_id) {
			wp_cache_delete($post_id, 'post_meta');
		}

		return $deleted;
	}

	/**
	 * @param array $args
	 * @param string $context 'view' or 'edit'
	 * @param string $return 'object' or 'id'
	 *
	 * @return static[]|int[]
	 */
	public static function query(array $args = [], $context = 'view', $return = 'object')
	{
		$query_args = [
			'post_type' => static::POST_TYPE,
			'post_status' => $context === 'view' ? 'publish' : ['publish', 'draft'],
			'posts_per_page' => -1,
			'no_found_rows' => true,
			'update_post_meta_cache' => false,
			'update_post_term_cache' => false,
		];

		if ($return === 'id') {
			$query_args['fields'] = 'ids';
		}

		if ($args) {
			$query_args = array_merge($query_args, $args);
		}

		$query = new \WP_Query($query_args);
		if (!$query->posts) return [];

		if (isset($query_args['fields'])) {
			return $query->posts;
		} else {
			$results = [];

			foreach ($query->posts as $post) {
				$results[] = static::instance($post, $context);
			}

			return $results;
		}
	}

	/**
	 * @param array $args
	 * @param string $context 'view' or 'edit'
	 * @param string $return 'object' or 'id'
	 *
	 * @return static|int
	 */
	public static function find(array $args = [], $context = null, $return = 'object')
	{
		$args['posts_per_page'] = 1;
		$results = static::query($args, $context);

		if ($results) {
			return $results[0];
		} elseif ($return === 'id') {
			return 0;
		} else {
			return static::instance(null, $context);
		}
	}
}
