/* Intraday Intelligence — app ke saare text (English + Hindi).
   Naya text jodna ho to dono (en aur hi) me same key se likho. {0}, {1} = values. */
const I18N = {
en: {
  nav_home: 'Home', nav_trades: 'Trades', nav_calc: 'Lot Calc', nav_review: 'Review', nav_more: 'More',
  sub_title: 'Gold Journal', all_acc: 'All Accounts', new_trade: 'New trade',
  today: 'Today', trades_today: 'Trades today', loss_left: 'Loss limit left', balance: 'Balance', risk_trade: 'Risk/trade', daily_limit: 'Daily limit',
  acc_row: '{0}/{1} trades · limit left {2}',
  alert_loss: '⛔ {0}: daily loss limit ({1}) hit. Stop trading this account today.',
  alert_max: '⚠️ {0}: max {1} trades reached today. No more trades.',
  overall: 'Overall Performance', net_after: 'Net P&L (after commission/swap) · {0} trades',
  win_rate: 'Win Rate', pf: 'Profit Factor', avg_win: 'Avg Win', avg_loss: 'Avg Loss', expectancy: 'Expectancy / trade', avg_r: 'Avg R', big_win: 'Biggest Win', big_loss: 'Biggest Loss',
  equity: 'Equity Curve', discipline: 'Discipline', rules_followed: 'Rules followed', pnl_rules_yes: 'P&L when rules followed', pnl_rules_no: 'P&L when rules broken',
  by_acc: 'By Account', by_setup: 'By Setup', by_session: 'By Session', by_mistake: 'Cost of Mistakes', monthly: 'Monthly P&L',
  th_trades: 'Trades', th_win: 'Win %', th_net: 'Net P&L',
  empty_home: 'No closed trades yet.<br>Tap <b class="gold">+</b> below to log your first trade.',
  empty_trades: 'No trades yet.<br>Tap <b class="gold">+</b> to add a trade.',
  open: 'OPEN', rules_broken: 'rules broken', lot: 'lot',
  calc_title: 'Lot Size Calculator', account: 'Account', entry_price: 'Entry Price', stop_loss: 'Stop Loss', target_opt: 'Target (optional)', risk_usd: 'Risk $', risk_usd_pct: 'Risk $ ({0}%)',
  calc_note: 'Formula: Lots = Risk $ ÷ (SL distance × {0} oz). 1 pip = $0.10 move. Change each account\'s settings in More → Accounts.',
  calc_enter: 'Enter entry and stop loss.', lot_size: 'Lot Size', sl_too_big: 'Stop loss is too wide — even 0.01 lot exceeds your risk. Skip this trade.',
  sl_pips: 'SL pips', actual_risk: 'Actual risk', profit_tp: 'Profit if target hits', rr_low: 'R:R is below {0} — skip as per your rules.',
  review_new: '+ Write today\'s review', review_empty: 'Every day, write your plan before the market and your lesson after.', mood: 'mood',
  check_pre: 'Daily preparation', check_entry: 'Before every trade', check_reset: 'The checklist resets automatically every day.',
  golden: 'Golden Rules', accounts: 'Accounts', acc_name: 'Account {0} name', bal_usd: 'Balance $', risk_pct: 'Risk / trade %', daily_pct: 'Daily loss %', max_trades: 'Max trades', oz_lot: 'Oz / lot',
  remove_acc: 'Remove account', add_acc: '+ New Account', min_rr: 'Minimum R:R (all accounts)', oz_note: 'Most brokers: 1 lot XAUUSD = 100 oz. Check with each broker.', save_acc: 'Save Accounts',
  customise: 'Customise (one item per line)', save_cust: 'Save', reset_lists: 'Restore default lists',
  backup: 'Backup (important!)', backup_note: 'All data is stored only in this phone\'s browser. Download a backup every week and keep it on Google Drive / WhatsApp.',
  bk_json: 'Download Backup (.json)', bk_csv: 'Export Trades to Excel/CSV', bk_restore: 'Restore Backup', wipe: 'Delete All Data',
  footer: 'Intraday Intelligence · Gold Journal · offline · your data stays on your phone',
  language: 'Language', choose_lang: 'Choose your language',
  l_setups: 'Setups', l_sessions: 'Sessions', l_emotions: 'Emotions', l_mistakes: 'Mistakes', l_bias: 'Market Bias options', l_checkPre: 'Checklist — Daily preparation', l_checkEntry: 'Checklist — Before every trade', l_rules: 'Golden Rules',
  t_bad_num: 'All values must be valid numbers', t_acc_saved: 'Accounts saved', t_acc_has: 'This account has {0} trades — delete or move them first', c_remove_acc: 'Remove this account?',
  t_cust_saved: 'Saved', c_reset: 'Restore all lists to default? (Your trades are not affected)', t_reset: 'Default lists restored',
  c_restore: 'The backup has {0} trades. Your current data will be replaced. Continue?', t_restored: 'Backup restored', t_bad_file: 'Invalid backup file',
  c_wipe: 'All trades and reviews will be permanently deleted. Did you take a backup? Delete?', c_wipe2: 'Are you sure? This cannot be undone.', t_wiped: 'Data deleted', t_download: 'Download started',
  trade_new: 'New Trade', trade_edit: 'Edit Trade', date: 'Date', session: 'Session', setup: 'Setup', direction: 'Direction', entry: 'Entry', target: 'Target', lots: 'Lots', entry_time: 'Entry time', exit_time: 'Exit time',
  exit_price: 'Exit Price', blank_open: '(blank = open)', comm_swap: 'Comm + Swap $', rules_q: 'Followed your rules?', emotion: 'Emotion', mistake: 'Mistake', notes: 'Notes / Lesson', save: 'Save', del_trade: 'Delete Trade',
  yes: 'YES', no: 'NO', buy: 'BUY', sell: 'SELL', risk: 'Risk', rr: 'R:R', net_pnl: 'Net P&L',
  risk_over: 'Risk is above this account\'s {0}% ({1})!', rr_min: 'R:R is below the minimum 1:{0}.',
  t_need: 'Date, Entry and Lots are required', t_need_sl: 'Stop Loss is required — no trade without a stop loss!', t_trade_saved: 'Trade saved', c_del_trade: 'Delete this trade?', t_deleted: 'Deleted',
  review_title: 'Daily Review', bias: 'Market Bias', this_day: 'This day', key_levels: 'Key Levels', plan: 'Today\'s Plan (before market)', mood_l: 'Mood (1-10)',
  good: 'What went well', bad: 'What went wrong', lesson: 'Today\'s Lesson', focus: 'Focus for tomorrow', del_review: 'Delete Review', t_date_req: 'Date is required', t_review_saved: 'Review saved', c_del_review: 'Delete this review?',
  locale: 'en-IN'
},
hi: {
  nav_home: 'होम', nav_trades: 'ट्रेड्स', nav_calc: 'लॉट कैलक', nav_review: 'रिव्यू', nav_more: 'और',
  sub_title: 'गोल्ड जर्नल', all_acc: 'सभी अकाउंट', new_trade: 'नई ट्रेड',
  today: 'आज', trades_today: 'आज की ट्रेड्स', loss_left: 'लॉस लिमिट बची', balance: 'बैलेंस', risk_trade: 'रिस्क/ट्रेड', daily_limit: 'डेली लिमिट',
  acc_row: '{0}/{1} ट्रेड्स · लिमिट बची {2}',
  alert_loss: '⛔ {0}: डेली लॉस लिमिट ({1}) हिट हो गई। आज इस अकाउंट में ट्रेडिंग बंद।',
  alert_max: '⚠️ {0}: आज की अधिकतम {1} ट्रेड्स पूरी। अब और ट्रेड नहीं।',
  overall: 'कुल परफॉर्मेंस', net_after: 'नेट P&L (कमीशन/स्वैप के बाद) · {0} ट्रेड्स',
  win_rate: 'विन रेट', pf: 'प्रॉफिट फैक्टर', avg_win: 'औसत जीत', avg_loss: 'औसत नुकसान', expectancy: 'प्रति ट्रेड उम्मीद', avg_r: 'औसत R', big_win: 'सबसे बड़ी जीत', big_loss: 'सबसे बड़ा नुकसान',
  equity: 'इक्विटी कर्व', discipline: 'अनुशासन', rules_followed: 'नियम माने', pnl_rules_yes: 'नियम मानने पर P&L', pnl_rules_no: 'नियम तोड़ने पर P&L',
  by_acc: 'अकाउंट के अनुसार', by_setup: 'सेटअप के अनुसार', by_session: 'सेशन के अनुसार', by_mistake: 'गलतियों की कीमत', monthly: 'मासिक P&L',
  th_trades: 'ट्रेड्स', th_win: 'जीत %', th_net: 'नेट P&L',
  empty_home: 'अभी कोई बंद ट्रेड नहीं है।<br>नीचे <b class="gold">+</b> दबाकर पहली ट्रेड लिखें।',
  empty_trades: 'कोई ट्रेड नहीं।<br><b class="gold">+</b> दबाकर ट्रेड जोड़ें।',
  open: 'खुली', rules_broken: 'नियम तोड़े', lot: 'लॉट',
  calc_title: 'लॉट साइज़ कैलकुलेटर', account: 'अकाउंट', entry_price: 'एंट्री प्राइस', stop_loss: 'स्टॉप लॉस', target_opt: 'टारगेट (वैकल्पिक)', risk_usd: 'रिस्क $', risk_usd_pct: 'रिस्क $ ({0}%)',
  calc_note: 'फॉर्मूला: लॉट = रिस्क $ ÷ (SL दूरी × {0} oz)। 1 पिप = $0.10 मूव। हर अकाउंट की सेटिंग और → अकाउंट में बदलें।',
  calc_enter: 'एंट्री और स्टॉप लॉस डालें।', lot_size: 'लॉट साइज़', sl_too_big: 'स्टॉप लॉस बहुत बड़ा है — 0.01 लॉट भी आपके रिस्क से ज़्यादा है। यह ट्रेड छोड़ दें।',
  sl_pips: 'SL पिप्स', actual_risk: 'असली रिस्क', profit_tp: 'टारगेट हिट पर प्रॉफिट', rr_low: 'R:R {0} से कम है — नियम के अनुसार छोड़ दें।',
  review_new: '+ आज का रिव्यू लिखें', review_empty: 'हर दिन मार्केट से पहले प्लान और बाद में सीख लिखें।', mood: 'मूड',
  check_pre: 'दिन की तैयारी', check_entry: 'हर ट्रेड से पहले', check_reset: 'चेकलिस्ट हर दिन अपने-आप रीसेट होती है।',
  golden: 'गोल्डन रूल्स', accounts: 'अकाउंट', acc_name: 'अकाउंट {0} का नाम', bal_usd: 'बैलेंस $', risk_pct: 'रिस्क / ट्रेड %', daily_pct: 'डेली लॉस %', max_trades: 'अधिकतम ट्रेड्स', oz_lot: 'Oz / लॉट',
  remove_acc: 'अकाउंट हटाएँ', add_acc: '+ नया अकाउंट', min_rr: 'न्यूनतम R:R (सभी अकाउंट)', oz_note: 'ज़्यादातर ब्रोकर में 1 लॉट XAUUSD = 100 oz। हर ब्रोकर से जाँच लें।', save_acc: 'अकाउंट सेव करें',
  customise: 'कस्टमाइज़ (हर लाइन = एक आइटम)', save_cust: 'सेव करें', reset_lists: 'डिफ़ॉल्ट लिस्ट वापस लाएँ',
  backup: 'बैकअप (ज़रूरी!)', backup_note: 'सारा डेटा सिर्फ़ इस फ़ोन के ब्राउज़र में है। हर हफ़्ते बैकअप डाउनलोड करके Google Drive / WhatsApp पर रख लें।',
  bk_json: 'बैकअप डाउनलोड (.json)', bk_csv: 'ट्रेड्स Excel/CSV में एक्सपोर्ट', bk_restore: 'बैकअप रीस्टोर करें', wipe: 'सारा डेटा डिलीट करें',
  footer: 'Intraday Intelligence · गोल्ड जर्नल · ऑफ़लाइन · डेटा आपके फ़ोन में',
  language: 'भाषा', choose_lang: 'अपनी भाषा चुनें',
  l_setups: 'सेटअप', l_sessions: 'सेशन', l_emotions: 'भावनाएँ', l_mistakes: 'गलतियाँ', l_bias: 'मार्केट बायस विकल्प', l_checkPre: 'चेकलिस्ट — दिन की तैयारी', l_checkEntry: 'चेकलिस्ट — हर ट्रेड से पहले', l_rules: 'गोल्डन रूल्स',
  t_bad_num: 'सभी वैल्यू सही नंबर होनी चाहिए', t_acc_saved: 'अकाउंट सेव हो गए', t_acc_has: 'इस अकाउंट में {0} ट्रेड्स हैं — पहले उन्हें डिलीट या मूव करें', c_remove_acc: 'यह अकाउंट हटाएँ?',
  t_cust_saved: 'सेव हो गया', c_reset: 'सारी लिस्ट डिफ़ॉल्ट पर वापस? (ट्रेड्स पर असर नहीं पड़ेगा)', t_reset: 'डिफ़ॉल्ट लिस्ट वापस आ गई',
  c_restore: 'बैकअप में {0} ट्रेड्स हैं। अभी का डेटा इससे बदल जाएगा। आगे बढ़ें?', t_restored: 'बैकअप रीस्टोर हो गया', t_bad_file: 'गलत बैकअप फ़ाइल',
  c_wipe: 'सारी ट्रेड्स और रिव्यू हमेशा के लिए डिलीट हो जाएँगे। बैकअप ले लिया? डिलीट करें?', c_wipe2: 'पक्का? यह वापस नहीं आएगा।', t_wiped: 'डेटा डिलीट हो गया', t_download: 'डाउनलोड शुरू',
  trade_new: 'नई ट्रेड', trade_edit: 'ट्रेड एडिट', date: 'तारीख', session: 'सेशन', setup: 'सेटअप', direction: 'दिशा', entry: 'एंट्री', target: 'टारगेट', lots: 'लॉट', entry_time: 'एंट्री समय', exit_time: 'एग्ज़िट समय',
  exit_price: 'एग्ज़िट प्राइस', blank_open: '(खाली = खुली)', comm_swap: 'कमीशन + स्वैप $', rules_q: 'नियम माने?', emotion: 'भावना', mistake: 'गलती', notes: 'नोट्स / सीख', save: 'सेव करें', del_trade: 'ट्रेड डिलीट करें',
  yes: 'हाँ', no: 'नहीं', buy: 'BUY', sell: 'SELL', risk: 'रिस्क', rr: 'R:R', net_pnl: 'नेट P&L',
  risk_over: 'रिस्क इस अकाउंट के {0}% ({1}) से ज़्यादा है!', rr_min: 'R:R न्यूनतम 1:{0} से कम है।',
  t_need: 'तारीख, एंट्री और लॉट ज़रूरी हैं', t_need_sl: 'स्टॉप लॉस ज़रूरी है — बिना SL ट्रेड नहीं!', t_trade_saved: 'ट्रेड सेव हो गई', c_del_trade: 'यह ट्रेड डिलीट करें?', t_deleted: 'डिलीट हो गई',
  review_title: 'डेली रिव्यू', bias: 'मार्केट बायस', this_day: 'इस दिन', key_levels: 'की लेवल्स', plan: 'आज का प्लान (मार्केट से पहले)', mood_l: 'मूड (1-10)',
  good: 'क्या अच्छा हुआ', bad: 'क्या गलती हुई', lesson: 'आज की सीख', focus: 'कल का फ़ोकस', del_review: 'रिव्यू डिलीट करें', t_date_req: 'तारीख ज़रूरी है', t_review_saved: 'रिव्यू सेव हो गया', c_del_review: 'यह रिव्यू डिलीट करें?',
  locale: 'hi-IN'
}
};

/* Checklist aur rules ki default lists, dono bhashaon me */
const DEF_TEXT_LISTS = {
en: {
  checkPre: ['Sleep and mood are fine — no trading on tilt','Checked the economic calendar (CPI, NFP, FOMC timings)','Checked DXY and US yields direction','Decided the higher-timeframe bias','Marked key levels (PDH, PDL, Asian High/Low)','Decided which session to trade'],
  checkEntry: ['Setup is in my playbook','Entry, SL and target are fixed in advance','R:R is at least 1:2','Lot size taken from the calculator','Max trades / loss limit not crossed','Spread is normal, news is 15+ min away','No FOMO or revenge feeling'],
  rules: ['Never move SL further away — only trail it','Daily loss limit hit = close the app, day over','2 losses in a row = 15-minute break','No new trade 15 min before/after news','No holding over the weekend on Friday night (gap risk)','Log every trade on the same day']
},
hi: {
  checkPre: ['नींद और मूड ठीक है — टिल्ट में ट्रेड नहीं','इकोनॉमिक कैलेंडर देखा (CPI, NFP, FOMC कब है)','DXY और US यील्ड्स की दिशा देखी','हायर टाइमफ्रेम बायस तय किया','की लेवल्स मार्क किए (PDH, PDL, Asian High/Low)','कौन सा सेशन ट्रेड करना है तय किया'],
  checkEntry: ['सेटअप मेरी प्लेबुक में है','एंट्री, SL और टारगेट पहले से तय','R:R कम से कम 1:2','लॉट साइज़ कैलकुलेटर से निकाला','अधिकतम ट्रेड्स / लॉस लिमिट पार नहीं हुई','स्प्रेड नॉर्मल, न्यूज़ 15 मिनट दूर','FOMO या बदले की भावना नहीं'],
  rules: ['SL कभी दूर नहीं करना — सिर्फ़ ट्रेल करना','डेली लॉस लिमिट हिट = ऐप बंद, दिन खत्म','लगातार 2 लॉस = 15 मिनट ब्रेक','न्यूज़ के 15 मिनट पहले/बाद नई ट्रेड नहीं','शुक्रवार रात वीकेंड के लिए होल्ड नहीं (गैप रिस्क)','हर ट्रेड उसी दिन जर्नल में लिखना']
},
/* पुराने वर्ज़न (Hinglish) की डिफ़ॉल्ट लिस्ट — पहचान कर नई भाषा से बदलने के लिए */
old: {
  checkPre: ['Neend aur mood theek hai — tilt me trade nahi','Economic calendar dekha (CPI, NFP, FOMC kab hai)','DXY aur US yields ka direction dekha','Higher timeframe bias decide kiya','Key levels mark kiye (PDH, PDL, Asian High/Low)','Kaunsa session trade karna hai fix kiya'],
  checkEntry: ['Setup mere playbook me hai','Entry, SL, Target pehle se fix','R:R kam se kam 1:2','Lot size calculator se nikala','Max trades / loss limit cross nahi hue','Spread normal, news 15 min door','FOMO / revenge feeling nahi'],
  rules: ['SL kabhi door nahi karna — sirf trail','Daily loss limit hit = app band, din khatam','2 loss lagatar = 15 minute break','News ke 15 min pehle/baad nayi trade nahi','Friday raat weekend ke liye hold nahi (gap risk)','Har trade usi din journal me likhna']
}
};
