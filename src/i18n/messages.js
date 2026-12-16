/**
 * UI translations for every language supported by LANGUAGES (cn, en, ja, de, fr).
 *
 * Each locale mirrors the exact same key structure. Pluralized entries use CLDR
 * categories ('one', 'other') selected via Intl.PluralRules.
 */

export const messages = {
  cn: {
    page: {
      title: 'Mehrwert · 物品市场',
    },
    header: {
      title: '物品市场',
      lede: '实时价格来自 Universalis。物品按所选大区的日均销量排序——玩家无法跨大区交易。',
    },
    controls: {
      themeToLight: '切换到浅色模式',
      themeToDark: '切换到深色模式',
      region: '区域',
      dataCenter: '大区',
      notIndexedYet: '（尚未索引）',
      language: '语言',
      refresh: '刷新',
      loading: '加载中…',
    },
    classifications: {
      hot: '热门',
      mild: '平稳',
      cold: '冷门',
    },
    subtitle: {
      hot: '日均销量前 {limit}',
      mild: '≥ {threshold} 件/天',
      cold: '< {threshold} 件/天',
    },
    section: {
      hotNote: '按预期收益排序',
      ariaLabel: '{label}物品',
      itemCount: {
        other: '{count} 件物品',
      },
      fetching: '正在从 Universalis 获取价格… {progress}%',
      loadsWhenOpened: '展开后加载',
      empty: {
        hot: '该大区暂无热门物品。',
        mild: '该大区暂无平稳物品。',
        cold: '该大区暂无冷门物品。',
      },
    },
    summary: {
      ariaLabel: '概览',
      trackedItems: '追踪物品',
      sweeping: '正在扫描 {indexed} / {total}',
      indexUpdated: '索引更新于 {time}',
    },
    notice: {
      loadingIndex: '正在从后端加载物品索引…',
      notIndexed:
        '{dataCenter} 尚未建立索引。已请求服务器优先扫描该大区，大约需要半分钟，请稍后刷新。',
    },
    errors: {
      prefix: '错误：{message}',
      loadDataCenters: '从后端加载大区列表失败',
      loadIndex: '从后端加载物品索引失败',
      loadMarket: '从 Universalis 加载{classification}市场数据失败',
    },
    card: {
      openOnUniversalis: '在 Universalis 上打开 {name}',
      soldPerDay: '件 / 天',
      gil: '金币',
      facts: {
        min: '最低价',
        average: '均价',
        listings: '挂单数',
        forSale: '在售总量',
      },
      expectedProfit: '预期收益',
      noListingToPriceAgainst: '暂无在售商品可供估价',
      listingsToggle: '在售列表（{count}）',
      noListings: '暂无在售',
      table: {
        unit: '单价',
        qty: '数量',
        total: '总价',
        world: '服务器',
      },
      loadingPrices: '正在加载价格',
      emptyNote: '该大区暂无在售记录，Universalis 中没有此物品的数据。',
    },
    backToTop: {
      ariaLabel: '返回顶部',
    },
    time: {
      justNow: '刚刚',
    },
    format: {
      none: '—',
    },
  },

  en: {
    page: {
      title: 'Mehrwert · Item Market',
    },
    header: {
      title: 'Item Market',
      lede: 'Live prices from Universalis. Items ranked by daily sales on the selected data center — players cannot trade across them.',
    },
    controls: {
      themeToLight: 'Switch to light mode',
      themeToDark: 'Switch to dark mode',
      region: 'Region',
      dataCenter: 'Data center',
      notIndexedYet: '(not indexed yet)',
      language: 'Language',
      refresh: 'Refresh',
      loading: 'Loading…',
    },
    classifications: {
      hot: 'Hot',
      mild: 'Mild',
      cold: 'Cold',
    },
    subtitle: {
      hot: 'Top {limit} by daily sales',
      mild: '≥ {threshold} sold/day',
      cold: '< {threshold} sold/day',
    },
    section: {
      hotNote: 'sorted by expected profit',
      ariaLabel: '{label} items',
      itemCount: {
        one: '{count} item',
        other: '{count} items',
      },
      fetching: 'Fetching prices from Universalis… {progress}%',
      loadsWhenOpened: 'Loads when opened',
      empty: {
        hot: 'No hot items on this data center.',
        mild: 'No mild items on this data center.',
        cold: 'No cold items on this data center.',
      },
    },
    summary: {
      ariaLabel: 'Summary',
      trackedItems: 'Tracked items',
      sweeping: 'sweeping {indexed} / {total}',
      indexUpdated: 'index updated {time}',
    },
    notice: {
      loadingIndex: 'Loading item index from backend…',
      notIndexed:
        '{dataCenter} has not been indexed yet. The server has been asked to sweep it next — this takes about half a minute. Refresh shortly.',
    },
    errors: {
      prefix: 'Error: {message}',
      loadDataCenters: 'Failed to load data centers from the backend',
      loadIndex: 'Failed to load the item index from the backend',
      loadMarket: 'Failed to load {classification} market data from Universalis',
    },
    card: {
      openOnUniversalis: 'Open {name} on Universalis',
      soldPerDay: 'sold / day',
      gil: 'gil',
      facts: {
        min: 'Min',
        average: 'Average',
        listings: 'Listings',
        forSale: 'For sale',
      },
      expectedProfit: 'Expected profit',
      noListingToPriceAgainst: 'no listing to price against',
      listingsToggle: 'Listings ({count})',
      noListings: 'No listings',
      table: {
        unit: 'Unit',
        qty: 'Qty',
        total: 'Total',
        world: 'World',
      },
      loadingPrices: 'Loading prices',
      emptyNote: 'No listings on this data center. Universalis has nothing recorded for it.',
    },
    backToTop: {
      ariaLabel: 'Back to top',
    },
    time: {
      justNow: 'just now',
    },
    format: {
      none: 'N/A',
    },
  },

  ja: {
    page: {
      title: 'Mehrwert · アイテムマーケット',
    },
    header: {
      title: 'アイテムマーケット',
      lede: 'Universalis のリアルタイム価格を表示します。選択したデータセンターでの日次販売数順に並びます（データセンターをまたいだ取引はできません）。',
    },
    controls: {
      themeToLight: 'ライトモードに切り替え',
      themeToDark: 'ダークモードに切り替え',
      region: 'リージョン',
      dataCenter: 'データセンター',
      notIndexedYet: '（未インデックス）',
      language: '言語',
      refresh: '更新',
      loading: '読み込み中…',
    },
    classifications: {
      hot: '人気',
      mild: '普通',
      cold: '低調',
    },
    subtitle: {
      hot: '日次販売数 上位 {limit} 件',
      mild: '≥ {threshold} 個/日',
      cold: '< {threshold} 個/日',
    },
    section: {
      hotNote: '予想収益順',
      ariaLabel: '{label}アイテム',
      itemCount: {
        other: '{count} 件',
      },
      fetching: 'Universalis から価格を取得中… {progress}%',
      loadsWhenOpened: '開くと読み込みます',
      empty: {
        hot: 'このデータセンターには人気アイテムがありません。',
        mild: 'このデータセンターには普通アイテムがありません。',
        cold: 'このデータセンターには低調アイテムがありません。',
      },
    },
    summary: {
      ariaLabel: '概要',
      trackedItems: '対象アイテム',
      sweeping: '集計中 {indexed} / {total}',
      indexUpdated: '最終更新: {time}',
    },
    notice: {
      loadingIndex: 'サーバーからアイテムインデックスを読み込み中…',
      notIndexed:
        '{dataCenter} はまだインデックスされていません。サーバーに優先集計を依頼しました（30秒ほどかかります）。しばらくしてから更新してください。',
    },
    errors: {
      prefix: 'エラー: {message}',
      loadDataCenters: 'サーバーからデータセンター一覧を読み込めませんでした',
      loadIndex: 'サーバーからアイテムインデックスを読み込めませんでした',
      loadMarket: 'Universalis から{classification}のマーケットデータを読み込めませんでした',
    },
    card: {
      openOnUniversalis: '{name} を Universalis で開く',
      soldPerDay: '個 / 日',
      gil: 'ギル',
      facts: {
        min: '最安値',
        average: '平均価格',
        listings: '出品数',
        forSale: '出品総数',
      },
      expectedProfit: '予想収益',
      noListingToPriceAgainst: '価格算出用の出品がありません',
      listingsToggle: '出品一覧（{count}）',
      noListings: '出品なし',
      table: {
        unit: '単価',
        qty: '個数',
        total: '合計',
        world: 'ワールド',
      },
      loadingPrices: '価格を読み込み中',
      emptyNote: 'このデータセンターに出品がありません。Universalis に記録が見つかりませんでした。',
    },
    backToTop: {
      ariaLabel: 'トップへ戻る',
    },
    time: {
      justNow: 'たった今',
    },
    format: {
      none: '—',
    },
  },

  de: {
    page: {
      title: 'Mehrwert · Gegenstandsmarkt',
    },
    header: {
      title: 'Gegenstandsmarkt',
      lede: 'Live-Preise von Universalis. Gegenstände sortiert nach täglichen Verkäufen im gewählten Datenzentrum — Handel zwischen Datenzentren ist nicht möglich.',
    },
    controls: {
      themeToLight: 'Zum hellen Design wechseln',
      themeToDark: 'Zum dunklen Design wechseln',
      region: 'Region',
      dataCenter: 'Datenzentrum',
      notIndexedYet: '(noch nicht indexiert)',
      language: 'Sprache',
      refresh: 'Aktualisieren',
      loading: 'Lädt…',
    },
    classifications: {
      hot: 'Heiß',
      mild: 'Mittel',
      cold: 'Kalt',
    },
    subtitle: {
      hot: 'Top {limit} nach Tagesverkäufen',
      mild: '≥ {threshold} / Tag',
      cold: '< {threshold} / Tag',
    },
    section: {
      hotNote: 'sortiert nach erwartetem Gewinn',
      ariaLabel: 'Gegenstände: {label}',
      itemCount: {
        one: '{count} Gegenstand',
        other: '{count} Gegenstände',
      },
      fetching: 'Preise werden von Universalis geladen… {progress}%',
      loadsWhenOpened: 'Wird beim Öffnen geladen',
      empty: {
        hot: 'Keine heißen Gegenstände in diesem Datenzentrum.',
        mild: 'Keine mittleren Gegenstände in diesem Datenzentrum.',
        cold: 'Keine kalten Gegenstände in diesem Datenzentrum.',
      },
    },
    summary: {
      ariaLabel: 'Übersicht',
      trackedItems: 'Erfasste Gegenstände',
      sweeping: 'Erfassung {indexed} / {total}',
      indexUpdated: 'Index aktualisiert: {time}',
    },
    notice: {
      loadingIndex: 'Gegenstandsindex wird geladen…',
      notIndexed:
        '{dataCenter} wurde noch nicht indexiert. Der Server erfasst es als Nächstes — dies dauert etwa eine halbe Minute. Bitte gleich aktualisieren.',
    },
    errors: {
      prefix: 'Fehler: {message}',
      loadDataCenters: 'Datenzentren konnten nicht vom Server geladen werden',
      loadIndex: 'Gegenstandsindex konnte nicht vom Server geladen werden',
      loadMarket: 'Marktdaten ({classification}) konnten nicht von Universalis geladen werden',
    },
    card: {
      openOnUniversalis: '{name} auf Universalis öffnen',
      soldPerDay: 'verkauft / Tag',
      gil: 'Gil',
      facts: {
        min: 'Min.',
        average: 'Durchschnitt',
        listings: 'Angebote',
        forSale: 'Zum Verkauf',
      },
      expectedProfit: 'Erwarteter Gewinn',
      noListingToPriceAgainst: 'kein Angebot zur Berechnung',
      listingsToggle: 'Angebote ({count})',
      noListings: 'Keine Angebote',
      table: {
        unit: 'Stück',
        qty: 'Anz.',
        total: 'Gesamt',
        world: 'Welt',
      },
      loadingPrices: 'Preise werden geladen',
      emptyNote: 'Keine Angebote in diesem Datenzentrum. Universalis hat hierzu keine Einträge.',
    },
    backToTop: {
      ariaLabel: 'Nach oben',
    },
    time: {
      justNow: 'gerade eben',
    },
    format: {
      none: '—',
    },
  },

  fr: {
    page: {
      title: 'Mehrwert · Marché des objets',
    },
    header: {
      title: 'Marché des objets',
      lede: 'Prix en direct de Universalis. Objets classés par ventes quotidiennes sur le centre de données sélectionné — les échanges entre centres sont impossibles.',
    },
    controls: {
      themeToLight: 'Passer en mode clair',
      themeToDark: 'Passer en mode sombre',
      region: 'Région',
      dataCenter: 'Centre de données',
      notIndexedYet: '(pas encore indexé)',
      language: 'Langue',
      refresh: 'Actualiser',
      loading: 'Chargement…',
    },
    classifications: {
      hot: 'Populaire',
      mild: 'Modéré',
      cold: 'Calme',
    },
    subtitle: {
      hot: 'Top {limit} des ventes par jour',
      mild: '≥ {threshold} vendus/jour',
      cold: '< {threshold} vendus/jour',
    },
    section: {
      hotNote: 'triés par bénéfice estimé',
      ariaLabel: 'Objets : {label}',
      itemCount: {
        one: '{count} objet',
        other: '{count} objets',
      },
      fetching: 'Récupération des prix depuis Universalis… {progress} %',
      loadsWhenOpened: 'Chargé à l’ouverture',
      empty: {
        hot: 'Aucun objet populaire sur ce centre de données.',
        mild: 'Aucun objet modéré sur ce centre de données.',
        cold: 'Aucun objet calme sur ce centre de données.',
      },
    },
    summary: {
      ariaLabel: 'Résumé',
      trackedItems: 'Objets suivis',
      sweeping: 'analyse {indexed} / {total}',
      indexUpdated: 'index mis à jour : {time}',
    },
    notice: {
      loadingIndex: 'Chargement de l’index des objets…',
      notIndexed:
        '{dataCenter} n’a pas encore été indexé. Le serveur va l’analyser en priorité — cela prend environ trente secondes. Actualisez sous peu.',
    },
    errors: {
      prefix: 'Erreur : {message}',
      loadDataCenters: 'Impossible de charger les centres de données depuis le serveur',
      loadIndex: 'Impossible de charger l’index des objets depuis le serveur',
      loadMarket: 'Impossible de charger les données de marché ({classification}) depuis Universalis',
    },
    card: {
      openOnUniversalis: 'Ouvrir {name} sur Universalis',
      soldPerDay: 'vendus / jour',
      gil: 'gils',
      facts: {
        min: 'Min.',
        average: 'Moyenne',
        listings: 'Offres',
        forSale: 'En vente',
      },
      expectedProfit: 'Bénéfice estimé',
      noListingToPriceAgainst: 'aucune offre pour estimer',
      listingsToggle: 'Offres ({count})',
      noListings: 'Aucune offre',
      table: {
        unit: 'Unité',
        qty: 'Qté',
        total: 'Total',
        world: 'Monde',
      },
      loadingPrices: 'Chargement des prix',
      emptyNote: 'Aucune offre sur ce centre de données. Universalis ne dispose d’aucune donnée pour cet objet.',
    },
    backToTop: {
      ariaLabel: 'Retour en haut',
    },
    time: {
      justNow: 'à l’instant',
    },
    format: {
      none: '—',
    },
  },
};
