export {};

type LanguageLabels = Record<string, Record<'en' | 'cn', string>>;

const LANG_LABELS: LanguageLabels = {
	r_contact_name: {
		en: "contact name is not entered",
		cn: "联系姓名没有填写"
	},
	r_first_name: {
		en: "first name is not entered",
		cn: "你的名字没有填写"
	},
	r_last_name: {
		en: "last name is not entered",
		cn: "你的姓氏没有填写"
	},
	r_email: {
		en: "email is not entered",
		cn: "你的电子邮件没有填写"
	},
	r_friend_email: {
		en: "friend email is not entered",
		cn: "你朋友的电子邮件没有填写"
	},
	r_contact_message: {
		en: "contact message is not entered",
		cn: "联系短信没有填写"
	},
	r_other_ads: {
		en: "Ads close to your interests",
		cn: "接近你的兴趣的广告"
	},
	r_ad_listed: {
		en: "listed",
		cn: "广告日期"
	},
	r_ad_name: {
		en: "item name is not entered",
		cn: "物品名称没有填写"
	},
	r_is_free: {
		en: "is your item free?",
		cn: "你的物品是否免费？"
	},
	r_currency: {
		en: "currency is not selected",
		cn: "币种没有选择"
	},
	r_contact_method: {
		en: "how a buyer can contact you is not specified",
		cn: "没有注明买方如何联系你"
	},
	r_contact_phone: {
		en: "contact phone number is not entered",
		cn: "你的联系电话号码没有填写"
	},
	r_no_description: {
		en: "Poster did not provide details",
		cn: "卖方没有提供物品详述"
	},
	r_message: {
		en: "brief message is not entered",
		cn: "简短留言没有填写"
	},
	r_price: {
		en: "price is not entered",
		cn: "价钱没有填写"
	},
	r_password: {
		en: "password is not entered",
		cn: "密码没有填写"
	},
	r_new_password: {
		en: "new password is not entered",
		cn: "新密码没有填写"
	},
	r_confirm_new_password: {
		en: "confirm new password is not entered",
		cn: "新密码没有确认"
	},
	r_category: {
		en: "category is not selected",
		cn: "没有注明物品总类"
	},
	r_item: {
		en: "sub category is not selected",
		cn: "没有注明物品分类"
	},
	r_province: {
		en: "province or state is not selected",
		cn: "没有注明物品所在省份或州"
	},
	r_city: {
		en: "city / town is not selected",
		cn: "没有注明物品所在城市或县城"
	},
	r_email_phone: {
		en: "enter the phone # or the email you used to add your post",
		cn: "请填写你刊登此广告时所用的电话号码或电子邮件地址"
	},
	r_post_id: {
		en: "enter the post id you received when your post was created",
		cn: "请填写你刊登此广告成功时获得的代码"
	},
	w_email: {
		en: "email is not correct",
		cn: "电子邮件不正确"
	},
	w_friend_email: {
		en: "friend email is not correct",
		cn: "你朋友的电子邮件不正确"
	},
	w_price: {
		en: "price is not correct",
		cn: "价钱不正确"
	},
	w_contact_phone: {
		en: "phone number is not correct",
		cn: "电话号码不正确"
	},
	w_password: {
		en: "password: minimum 10 characters, at least one English letter and one digit, no space",
		cn: "密码： 不少于十个字符，其中至少一个英文和数字字符， 不含空格"
	},
	w_new_password: {
		en: "new password: minimum 10 characters, at least one English letter and one digit, no space",
		cn: "新密码： 不少于十个字符，其中至少一个英文和数字字符， 不含空格"
	},
	w_confirm_new_password: {
		en: "confirm new password: minimum 10 characters, at least one English letter and one digit, no space",
		cn: "确认新密码： 不少于十个字符，其中至少一个英文和数字字符， 不含空格"
	},
	w_max_pit_size: {
		en: "maximum size of picture exceeded (7MB)",
		cn: "照片大小不可超过七兆"
	},
	w_pit_file: {
		en: "the selected file is not a picture",
		cn: "所选照片的格式不对"
	},
	no_permission: {
		en: "You have no permission",
		cn: "你没有权限"
	},
	not_sign_in: {
		en: "You are not signed in or your session timeouts",
		cn: "你没有登陆或是已经过期"
	},
	not_your_post: {
		en: "This is not your post",
		cn: "这不是你的广告"
	},
	no_such_post: {
		en: "Post is not found",
		cn: "无此广告"
	},
	no_search_result: {
		en: "No match found",
		cn: "搜寻无结果"
	},
	no_retrieve_result: {
		en: "No such a post can be found, please check the information you entered",
		cn: "搜寻不到你的广告，请检查你填写的信息是否正确"
	},
	email_exist: {
		en: "This email is already registered",
		cn: "此电子邮件已经注册"
	},
	email_not_found: {
		en: "this email is not found",
		cn: "此电子邮件不存在"
	},
	wrong_password: {
		en: "the password is not correct",
		cn: "密码不正确"
	},
	account_done: {
		en: "Account is created, you can sign in anytime",
		cn: "新账户注册成功，你随时可以登陆"
	},
	r_add_photos: {
		en: "add photos",
		cn: "附加照片"
	},
	p_browse: {
		en: "photo",
		cn: "查找或拍照"
	},
	p_main: {
		en: "main photo",
		cn: "选为主照片"
	},
	p_delete: {
		en: "delete",
		cn: "删除照片"
	},
	ad_added: {
		en: "is added to the site",
		cn: "刊登成功"
	},
	ad_updated: {
		en: " is updated",
		cn: "更改成功"
	},
	remember: {
		en: "You are not signed in, so remember the following for future reference",
		cn: "由于你没有登陆，请记下这些信息以便将来使用"
	},
	post_id: {
		en: "post id",
		cn: "广告号码"
	},
	phone: {
		en: "phone",
		cn: "电话号码"
	},
	email: {
		en: "email",
		cn: "电子邮件"
	},
	edit_profile_done: {
		en: "Your profile is changed successfully, Thanks",
		cn: "你的个人信息更改成功，谢谢！"
	},
	r_process: {
		en: "processing...",
		cn: "正在处理..."
	},
	r_no_close: {
		en: "do not close or refresh your screen",
		cn: "请勿关闭或刷新窗口"
	},
	r_take_time: {
		en: "this might take a while if you upload pictures",
		cn: "如果你附加了图片， 这会多用点时间"
	},
	r_unretrivable: {
		en: "this will not be reverted",
		cn: "这不可逆转"
	},
	r_sure_delete: {
		en: "are you sure you are going to delete this post?",
		cn: "你肯定要删除这个广告吗？"
	},
	r_ok_btn: {
		en: "OK",
		cn: "确认"
	},
	r_cancel_btn: {
		en: "CANCEL",
		cn: "取消"
	},
	r_subject: {
		en: "subject is not entered",
		cn: "标题没有填写"
	},
	info_missing: {
		en: "information missing",
		cn: "数据丢失"
	},
	no_ad_found: {
		en: "post not found",
		cn: "无此广告"
	},
	friend_share_sub: {
		en: "Your friend recommends an ad to you",
		cn: "你的朋友向你推荐一广告"
	},
	set_pwd_sub: {
		en: "Reset your password",
		cn: "重新设置密码"
	},
	contact_sent: {
		en: "your message has been sent to us, you'll be contacted shortly",
		cn: "你的留言已发给我们， 我们会尽快和你联系"
	},
	link_sent: {
		en: "Your recommendation has been sent to",
		cn: "你的推荐已发至"
	},
	msg_sent_to_seller: {
		en: "your message has been sent to the seller, check your email for response later",
		cn: "你的短信已经发给卖方"
	},
	visitor_in_err: {
		en: "your session might have expired, please retrieve your post again",
		cn: "数据过时， 请重新调出你的广告"
	},
	reset_link_sent: {
		en: "a reset password link has been sent to the email address you specified",
		cn: "一份用于重设密码的电子邮件已经发至你指定的邮箱， 请查阅"
	},
	w_pwd_no_match: {
		en: "both passwords do not match",
		cn: "密码不一致"
	},
	wrong_url_param: {
		en: "The url parameters are not correct",
		cn: "网址参数不正确"
	},
	pwd_reseted: {
		en: "Your password has been reset",
		cn: "密码重设成功"
	},
	re_sign_in: {
		en: "your session might have expired, please sign in again",
		cn: "数据过时， 请重新登陆"
	},
	sign_outed: {
		en: "you are already signed out",
		cn: "你已经退出"
	},
	no_addr: {
		en: "No address specified",
		cn: "卖方无注明详细地址"
	},
	buddy: {
		en: "Friend",
		cn: "朋友"
	},
	buyer_ask: {
		en: "Your buyer asks: ",
		cn: "买方询问: "
	},
	currency_c: {
		en: "CAN \$",
		cn: "加拿大元 "
	},
	currency_u: {
		en: "US \$",
		cn: "美元 "
	},
	currency_r: {
		en: "RMB ¥",
		cn: "人民币元 "
	},
	no_sch_result: {
		en: "No posts are found, please refine your search criteria",
		cn: "找不到你要搜寻的广告， 请重新选择或填写"
	},
	p_edit_title: {
		en: "Make changes to your post",
		cn: "更改广告"
	},
	p_post_title: {
		en: "Post an item on this site for sales",
		cn: "刊登销售物品"
	},
	p_cat_title: {
		en: "Select a category",
		cn: "物品总类"
	},
	p_cat_hint: {
		en: "e.g. Computer",
		cn: "如：电脑"
	},	
	p_sub_cat_title: {
		en: "Select a sub category",
		cn: "分类"
	},
	p_sub_cat_hint: {
		en: "Select a sub category that belongs to the above selected category, e.g. Motherhboard",
		cn: "请选一属于上面总类中的一个分类，如：主板"
	},
	p_name_title: {
		en: "Enter the name of this posted item",
		cn: "所售物品的名称"
	},
	p_ad_name_placeholder: {
		en: "e.g. Excellent Winter Tires",
		cn: "如：优质冬季轮胎"
	},
	p_ad_name_hint: {
		en: "The name should be meaningful to catch a buyer's eyes",
		cn: "物品名称应该具备一定的吸引力"
	},
	p_free_title: {
		en: "Is this item free?",
		cn: "该物品是否免费？"
	},
	p_price_title: {
		en: "Price",
		cn: "价钱"
	},
	p_yes_title: {
		en: "Yes",
		cn: "免费"
	},
	p_no_title: {
		en: "No",
		cn: "不免费"
	},
	p_price_hint: {
		en: "No currency sign, only monetary amount is required, e.g. 125.45",
		cn: "只需填写金额，请勿注明币种，如：125.45"
	},
	p_detail_title: {
		en: "Tell buyers its details",
		cn: "物品详情"
	},
	p_detail_hint: {
		en: "Tell the buyer the detailed description of this posted item",
		cn: "将该物品的详细情况告诉买方"
	},
	p_detail_placeholder: {
		en: "4 winter tires, good working condition...",
		cn: "四个雪胎，工作状态良好"
	},
	p_add_photo_title: {
		en: "add photos",
		cn: ""
	},
	p_add_photo_hint: {
		en: "You can add 10 pictures to your posted item. The one selected as the main picture will be shown on the ad listing. You are recommended to add at least one picture to let your item more attractive. Supported formats: jpeg, bmp, png",
		cn: "你可附加十张照片，选定为主图片的照片将会出现在首页上，建议你附加至少一张照片来增加你欲售物品的吸引力，可选格式为 jpeg， bmp， png"
	},
	p_add_photo_btn: {
		en: "add",
		cn: "添加"
	},
	p_contact_title: {
		en: "Your contact information for this post",
		cn: "该广告的联系方式"
	},
	p_contact_you_title: {
		en: "How would you like the buyer to contact you?",
		cn: "你希望买方如何联系你"
	},
	p_select_phone_hint: {
		en: "By checking the Phone box and entering a phone number, you agree to be called by a prostective buyer who is interested in this item",
		cn: "选择电话联系并填写电话号码, 表示你同意对你的物品感兴趣的买方拨打你的电话号码和你联系"
	},
	p_contact_you_hint_1: {
		en: "By checking the Email box, you allow us to send to your registered email address a message of a prospective buyer who is interested in this item",
		cn: "选择电子邮件联系, 表示你容许我们将对你的物品感兴趣的买方的邮件短信发送给你"
	},
	p_contact_you_hint_2: {
		en: "You are not signed in, by checking the Email box and entering your email address, you allow us to send you the message of a prospective buyer who is interested in this item",
		cn: "由于你没有登陆，如果选择并填写电子邮件，表示你容许我们将对你的物品感兴趣的买方的邮件短信发送给你"
	},
	p_phone: {
		en: "Phone",
		cn: "电话"
	},
	p_email: {
		en: "Email",
		cn: "电子邮件"
	},
	p_phone_title: {
		en: "Your phone number",
		cn: "你的电话号码"
	},
	p_phone_hint: {
		en: "Make sure you enter a legitimate phone number",
		cn: "务必填写真实的电话号码"
	},
	p_email_title: {
		en: "Enter your contact email address",
		cn: "你的电子邮件"
	},
	p_email_hint: {
		en: "Since you are not signed in, you need to enter the email address so the buyer can contact you later. Make sure your email is legitimate",
		cn: "你没有登陆，你需填写真实的电子邮件地址，这样买方才能通过本系统发邮件给你"
	},
	p_loc_title: {
		en: "Location of the item",
		cn: "物品所在地"
	},
	p_province_title: {
		en: "Select a Canadian province / USA state",
		cn: "省份 / 州"
	},
	p_city_title: {
		en: "City",
		cn: "城市 / 县城"
	},
	p_add_title: {
		en: "Address",
		cn: "街道地址"
	},
	p_add_placeholder: {
		en: "e.g. 200 University Avenue",
		cn: "如：学院大道200号"
	},
	p_post_it: {
		en: "Post This Item",
		cn: "刊登该物品"
	},
	p_province_hint: {
		en: "In which province is this item located?",
		cn: "该物品现在省份？"
	},
	p_city_hint: {
		en: "In which city/town is this item located? If your city is not found in the list, pick the one from the list which is close to you",
		cn: "该物品现在哪一城市或县城？ 如不在列表内， 请从中选择最近的城镇"
	},
	p_add_hint: {
		en: "Optional but good to specify where your item is",
		cn: "可以不填，但为让买方知道物品在何处最好填写"
	},
	p_upt_post: {
		en: "Update My Post",
		cn: "更改此广告"
	},
	p_del_post: {
		en: "Delete My Post",
		cn: "删除此广告"
	},
	p_post_id: {
		en: "ID",
		cn: "广告号码"
	},	
	p_can_dollar: {
		en: "CAN Dollar",
		cn: "加拿大元"
	},
	p_us_dollar: {
		en: "US Dollar",
		cn: "美元"
	},
	p_rmb_yuan: {
		en: "RMB Yuan",
		cn: "人民币元"
	},
	p_currency_title: {
		en: "Currency",
		cn: "币种"
	},
	c_menu: {
		en: "Menu",
		cn: "网站菜单"
	},
	c_home: {
		en: "Home",
		cn: "返回首页"
	},
	c_search: {
		en: "Search Advertise",
		cn: "查寻广告"
	},
	c_key_search: {
		en: "Keyword search...",
		cn: "关键词查寻 ..."
	},
	c_account: {
		en: "My Account",
		cn: "我的帐户"
	},
	c_contact: {
		en: "Contact Us",
		cn: "联系我们"
	},
	c_post: {
		en: "Post Advertise",
		cn: "刊登广告"
	},
	c_edit: {
		en: "Edit Advertise",
		cn: "更改广告"
	},
	c_edit_ad: {
		en: "edit ad",
		cn: "更改广告"
	},
	c_sign_in: {
		en: "sign in",
		cn: "登陆"
	},
	c_sign_out: {
		en: "sign out",
		cn: "退出"
	},
	c_host_shell: {
		en: "Host Shell",
		cn: "宿主应用"
	},
	c_signing_out: {
		en: "Signing out...",
		cn: "正在退出..."
	},
	c_forget_password: {
		en: "forget password",
		cn: "忘记密码"
	},
	c_register: {
		en: "create a new account",
		cn: "建立新帐户"
	},
	c_language: {
		en: "简体中文",
		cn: "ENGLISH"
	},
	c_eml_addr: {
		en: "Email address",
		cn: "电子邮件"
	},
	c_passwd: {
		en: "Password",
		cn: "密码"
	},
	c_fgt_passwd: {
		en: "I forgot my password",
		cn: "忘记密码"
	},
	c_gen_account: {
		en: "Create a new account",
		cn: "新建帐户"
	},
	c_cancel: {
		en: "Cancel",
		cn: "取消"
	},
	c_submit: {
		en: "Submit",
		cn: "提交"
	},
	c_reset_passwd_title: {
		en: "Request to reset password",
		cn: "申请重新设置密码"
	},
	c_reset_passwd_email_title: {
		en: "Please enter your email address you used to create your account, an email will be sent to this address for you to reset your password",
		cn: "请填入你建立帐户时所用的电子邮件地址，一份邮件将会被发送至该地址为你重新设置密码所用"
	},
	c_gen_account_tile: {
		en: "Create New Account",
		cn: "建立新帐户"
	},
	c_first_name: {
		en: "First name",
		cn: "名字"
	},
	c_last_name: {
		en: "Last name",
		cn: "姓氏"
	},
	c_search_btn: {
		en: "Search",
		cn: "搜索"
	},
	c_search_title: {
		en: "Search sales items posted on the site",
		cn: "搜索本网站上刊登的销售物品"
	},
	c_keyword_placeholder: {
		en: "enter a key word, e.g. motherboard",
		cn: "填入关键词，例如：主板"
	},
	c_visitor_retrieve_title: {
		en: "You had a post created as a visitor and want to change it",
		cn: "你在未登陆的情况下刊登过要销售的物品，现在需对该广告进行更改"
	},
	c_retrieve_hint: {
		en: "If you added this post as a logged in user, then tab: ",
		cn: "如果你是登陆后刊登的广告，请触及： "
	},
	c_eml_ph_title: {
		en: "Email address or phone number entered when this post was added",
		cn: "当时刊登时所用的电子邮件地址或电话号码"
	},
	c_post_id_title: {
		en: "Post id displayed by the system when the post was created successfully",
		cn: "刊登结束时系统产生并显示的广告号码"
	},
	c_ad_edit_ok: {
		en: "Your ad is changed successfully",
		cn: "你的广告更改完毕"
	},
	c_retrieve: {
		en: "Retrieve",
		cn: "调出"
	},
	c_contact_us: {
		en: "Contact Us",
		cn: "联系我们"
	},
	c_return_eml: {
		en: "Your return email",
		cn: "你的电子邮件"
	},
	c_subject: {
		en: "Subject",
		cn: "标题"
	},
	c_message: {
		en: "Message",
		cn: "留言"
	},
	c_contact_poster_link: {
		en: "Communicate with the poster",
		cn: "联系广告人【卖方】"
	},
	c_email_friend_link: {
		en: "Recommend this to a friend",
		cn: "推荐给朋友"
	},
	c_contact_phone_title_1: {
		en: "The poster expects to be contacted by calling",
		cn: "卖方希望你拨打这个电话号码与其联系"
	},
	c_contact_phone_title_2: {
		en: "The poster can also be contacted by calling",
		cn: "你也可拨打这个电话号码与卖方联系"
	},
	c_contact_poster_title: {
		en: "Contact the poster/seller",
		cn: "联系广告人/卖方"
	},
	c_msg_post_title: {
		en: "Your message to the poster",
		cn: "给卖方的短信"
	},
	c_msg_post_hint: {
		en: "Hi buddy, where can I pick up this item? What's the best time to give you a call?",
		cn: "朋友，我到什么地方取这物品？ 什么时候给你打电话最合适？"
	},
	c_close: {
		en: "Close",
		cn: "关闭"
	},
	c_ad_detail_err_title: {
		en: "Unfortunately, the post you are requesting can not be retrieved",
		cn: "对不起，无法找到你索取的这个广告"
	},
	c_free_offer: {
		en: "Item is free",
		cn: "此物品免费"
	},
	c_friend_eml: {
		en: "Friend Email Address",
		cn: "你朋友的电子邮件"
	},
	c_profile: {
		en: "my profile",
		cn: "个人信息"
	},
	c_my_post: {
		en: "my posts",
		cn: "我的广告"
	},
	c_category: {
		en: "category",
		cn: "总类"
	},
	c_sub_category: {
		en: "sub-category",
		cn: "分类"
	},
	c_permission: {
		en: "permission",
		cn: "权限"
	},
	c_advertise: {
		en: "advertise",
		cn: "广告"
	},
	c_hit: {
		en: "hit",
		cn: "点击"
	},
	c_user: {
		en: "user",
		cn: "用户"
	},
	c_static_content: {
		en: "static-content",
		cn: "产生静态文件"
	},
	c_start_server: {
		en: "start-server",
		cn: "重启服务器"
	},
	c_basic_info: {
		en: "Basic information",
		cn: "基本信息"
	},
	c_eml_desc: {
		en: "can not be changed, this is your unique identifier",
		cn: "不可更改，这是你独特的登陆代码"
	},
	c_pwd_desc: {
		en: "not shown, enter a new one to update",
		cn: "没有显示，可以填入新密码更新"
	},
	c_upt_profile: {
		en: "Update My Profile",
		cn: "更新信息"
	},
	c_my_posts: {
		en: "My posted items for sales on this site",
		cn: "我的销售广告"
	},
	c_delete: {
		en: "delete ad",
		cn: "删除广告"
	},
	c_set_pwd_title: {
		en: "Reset password",
		cn: "重新设置密码"
	},
	c_new_pwd_title: {
		en: "New password",
		cn: "新密码"
	},
	c_con_new_pwd_title: {
		en: "Confirm new password",
		cn: "确认新密码"
	},
	c_reset_link_done: {
		en: "This link has already been used successfully",
		cn: "此连接已经使用过"
	},
	c_reset_link_wrong: {
		en: "The information in the link is invalid",
		cn: "连接中的数据有误"
	},
	c_reset_err_title: {
		en: "Error, possible reasons",
		cn: "错误， 原因如下"
	},
	c_no_sch_result: {
		en: "No posts are found, please refine your search criteria",
		cn: "找不到你要搜寻的广告"
	},
	c_no_functions: {
		en: "no other functions on this screen",
		cn: "此网页无其他功能"
	},
	c_ad_scr_detail: {
		en: "Details",
		cn: "物品详述"
	},
	c_ad_scr_location: {
		en: "Location",
		cn: "物品所在地"
	},
	c_ad_scr_price: {
		en: "Price",
		cn: "价钱"
	},
	c_call_poster: {
		en: "call the poster",
		cn: "拨打卖方电话"
	},
	c_static_html: {
		en: "static-htmls",
		cn: "产生静态页面"
	},
	c_site_title: {
		en: "buy and sell new, used products - sales platform at esaleshome.com",
		cn: "全新，二手商品买卖平台 - esaleshome.com"
	},
	c_ad_detail_title: {
		en: "The ad you currently selected",
		cn: "你当前选择的广告"
	},
	loading_data: {
		en: "One moment please...",
		cn: "请稍后..."
	},
	loading_large_image: {
		en: "Loading large picture",
		cn: "加载大尺寸照片"
	},
	unknown_error: {
		en: "Error",
		cn: "错误"
	},
	ui_error: {
		en: "UI error",
		cn: "前端错误"
	},
	backend_error: {
		en: "Backend error",
		cn: "后端错误"
	},
	host_info: {
		en: "React (ES6)",
		cn: "React (ES6)"
	},
	confirm_signout: {
		en: "Are you sure you will sign out?",
		cn: "你真的要退出吗？"
	},
	sort_by: {
		en: "Sort",
		cn: "排序"
	},
	sort_date_AZ: {
		en: "Date (A - Z)",
		cn: "日期 (A - Z)"
	},
	sort_date_ZA: {
		en: "Date (Z - A)",
		cn: "日期 (Z - A)"
	},
	sort_price_09: {
		en: "Price (0 - 9)",
		cn: "价格 (0 - 9)"
	},
	sort_price_90: {
		en: "Price (9 - 0)",
		cn: "价格 (9 - 0)"
	},
	ad_found: {
		en: "ad",
		cn: "份广告"
	},
	ads_found: {
		en: "ads",
		cn: "份广告"
	},
	ad_page: {
		en: "Page",
		cn: "页面"
	},
	jump_page: {
		en: "To page",
		cn: "跳至页面"
	}
};

LANG_LABELS.c_sign_in = {
	en: "Sign In",
	cn: "登陆"
};

exports.label = () => LANG_LABELS;
