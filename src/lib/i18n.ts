import type { CanonicalOccasionTag } from '../data/seedPerfumes.ts';

export type Locale = 'id' | 'en';

export interface FinderQuizOption { id: string; label: string; desc: string; }
export interface FinderQuizStep { kicker: string; options: FinderQuizOption[]; }

export interface LabeledOption { value: string; label: string; }
export interface DescribedOption { value: string; label: string; desc: string; }

export interface Translations {
  appName: string;
  tagline: string;
  sampleDataBadge: string;
  sampleDataNotice: string;
  nav: {
    home: string;
    library: string;
    catalog: string;
    discover: string;
    scentFinder: string;
    compare: string;
    tryItFirst: string;
    profile: string;
    bag: string;
    signIn: string;
    signOut: string;
    register: string;
    admin: string;
  };
  home: {
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    startFinder: string;
    openLibrary: string;
    quickLog: string;
    addFirstBottle: string;
    openLibraryButton: string;
    quickAdd: string;
    quickFinder: string;
    quickCatalog: string;
    glanceTitle: string;
    glanceTruth: string;
    whatsNewTitle: string;
    todayTitle: string;
    todayStatusNotLogged: string;
    todayStatusLogged: string;
    todayExample: string;
    curatorTitle: string;
    curatorEmpty: string;
    whatsNewCount: string;
    currentlyWearingLabel: string;
    wishlistLabel: string;
    wearsLabel: string;
    scentDnaTitle: string;
    scentDnaCalculated: string;
    logTodayTitle: string;
    logTodaySubtitle: string;
    bottlesInRotation: string;
    logWearAction: string;
    repurchaseAction: string;
    lowBottleAlert: string;
    remainingText: string;
    lowBottleBannerSingle: string;
    lowBottleBannerGrouped: string;
    buyAgain: string;
    markAsFinished: string;
  };
  emptyStates: {
    libraryWearingTitle: string;
    libraryWearingBody: string;
    libraryWearingCta: string;
    libraryWishlistCta: string;
    libraryFavoritesTitle: string;
    libraryFavoritesBody: string;
    libraryFavoritesCta: string;
    libraryMemoriesTitle: string;
    libraryMemoriesBody: string;
    libraryMemoriesCta: string;
    libraryDnaProgress: string;
    diaryTitle: string;
    diaryBody: string;
    diaryCtaLog: string;
    diaryCtaStory: string;
    compareTitle: string;
    compareBody: string;
    compareCta: string;
  };
  diary: {
    title: string;
    kicker: string;
    subtitle: string;
    tabWearLogs: string;
    tabScentStories: string;
    tabReviews: string;
    statsWears: string;
    statsCompliments: string;
    statsStreak: string;
    statsStories: string;
    quickLogTitle: string;
    selectBottle: string;
    spraysLabel: string;
    moodLabel: string;
    occasionLabel: string;
    weatherLabel: string;
    complimentCheckbox: string;
    quickLogAction: string;
    emptyWears: string;
    newStoryButton: string;
    draftAutoSaved: string;
    storyTitlePlaceholder: string;
    storyBodyPlaceholder: string;
    publishStoryAction: string;
    saveDraftAction: string;
    writeReviewButton: string;
    filterByPerfume: string;
  };
  library: {
    title: string;
    kicker: string;
    valueLabel: string;
    tabCurrentlyWearing: string;
    tabWishlist: string;
    tabFavorite: string;
    tabMemories: string;
    emptyCurrentlyWearing: string;
    emptyWishlist: string;
    emptyFavorite: string;
    emptyMemories: string;
    addBottle: string;
    searchCatalog: string;
    addCustomManual: string;
    logWear: string;
    viewSpecs: string;
  };
  product: {
    brandClaimsTitle: string;
    wearersVsClaims: string;
    notesPyramid: string;
    topNotes: string;
    heartNotes: string;
    baseNotes: string;
    longevity: string;
    sillage: string;
    climate: string;
    referencePrice: string;
    buyOfficialShopee: string;
    buyOfficialTokopedia: string;
    affiliateDisclosure: string;
    hampirHabis: string;
  };
  finder: {
    stepOf: string;
    climateQuestion: string;
    climateExplanation: string;
    back: string;
    skip: string;
    continue: string;
    notSure: string;
    matchScore: string;
    whyItFits: string;
    possibleMismatch: string;
  };
  compare: {
    title: string;
    subtitle: string;
    slotsFilled: string;
    attribute: string;
    originTier: string;
    concentration: string;
    family: string;
    matchScore: string;
    skinLongevity: string;
    estimatedPrice: string;
    buyAction: string;
  };
  toast: {
    loggedWear: string;
    undo: string;
    saved: string;
  };
  install: {
    title: string;
    body: string;
    installButton: string;
    later: string;
    iosTitle: string;
    iosBody: string;
    closeLabel: string;
  };
  footer: {
    about: string;
    privacy: string;
    terms: string;
    affiliateDisclosure: string;
    contact: string;
    integrityStatement: string;
  };

  common: {
    loading: string;
    closeDialog: string;
    priceCheckedOn: string;
    coldStartBanner: string;
    matchPercent: string;
    finderButton: string;
    finderButtonAria: string;
  };
  app: {
    gagalMemuatDatamuDariServerPeriksaKo: string;
    gagalMenyimpanPerubahanCobaLagi: string;
    cobaLagi: string;
    hapusBotolJudul: string;
    hapusBotolIsi: string;
    hapusBotolIsiNama: string;
    hapusBotolYa: string;
    hapusBotolBatal: string;
    skipToContent: string;
    n0Tersisa: string;
    dibatalkan0Tersisa: string;
    tambahRincian: string;
    botolDitandaiSelesaiDanDipindahkanKe: string;
    catatanSemprotDihapus: string;
    ceritaAromaBerhasilDipublikasikanKeLi: string;
    draftCeritaTersimpan: string;
    ceritaBerhasilDihapus: string;
    ulasanDiterimaMenungguModerasi: string;
    parfumDihapusDariKomparasi: string;
    maksimal3ParfumDapatDibandingkanSecar: string;
    dihapusDariWishlist: string;
    ditambahkanKeWishlist: string;
    pesananSampel0BerhasilDibuatSimulasi: string;
    parfum0BerhasilDitambahkanKeKatalog: string;
    parfum0BerhasilDiperbarui: string;
    parfumBerhasilDihapusDariKatalog: string;
    ulasanDisetujuiDanKiniTampilPublik: string;
    ulasanDitangguhkan: string;
    ulasanDihapus: string;
    botolBaruBerhasilDisimpanKeLemarimu: string;
    botolBerhasilDiperbarui: string;
    botolDihapusDariLemari: string;
    masukkanEmailKamu: string;
    berhasilMasukAkun: string;
    akunDibuatPeriksaEmailUntukLinkVerif: string;
    masukkanEmailKamuDuluLaluTekanLupaK: string;
    linkAturUlangKataSandiTelahDikirimK: string;
    textFffef2Underline: string;
    english: string;
    id: string;
    idEn: string;
    modeDemoKamuSedangMelihatDataContoh: string;
    keluarDariDemo: string;
    kamuBelumMasukKoleksimuMasihKosongBu: string;
    lihatContohDenganDataDemo: string;
    daftarAkun: string;
    backendBelumTerhubungMasukDanDaftarA: string;
    mulaiScentFinder: string;
    jelajahi0KatalogParfum: string;
    bukaPustakaSaya: string;
    idId: string;
    memoriAromaPadaHariIni: string;
    bacaDiBukuHarian: string;
    rotasiHarian: string;
    mulaiPerjalananOlfaktif: string;
    n3LangkahMemulaiSenstoria: string;
    bangunLemariAromaPersonalDanTemukanW: string;
    n1TemukanSignatureScentLewatScentFind: string;
    ketahuiProfilPiramidaAromaDanPreferen: string;
    mulaiScentFinder2: string;
    n2TambahkanBotolPertamaKeLemari: string;
    koleksiDariKatalogKurasiAtauBotolCus: string;
    bukaPustaka: string;
    n3CatatSemprotanPertamamuDiBukuHarian: string;
    simpanSuasanaHatiCuacaDanKenanganAro: string;
    bukaBukuHarian: string;
    rincianSemprotSuasanaCuaca: string;
    halamanIniHanyaUntukAdmin: string;
    kamuTidakMemilikiAksesAdminKembaliKe: string;
    kembaliKeBeranda: string;
    ruangKomparasiDikosongkan: string;
    rincian: string;
    lupaKataSandi: string;
    seluruhDataPribadiAndaTelahDimusnahka: string;
      addedToCompare: string;
    addedToLibrary: string;
    unnamedPerfume: string;
    dataRightsTitle: string;
    homeAria: string;
    languageSwitchTitle: string;
    signOutTitle: string;
    signOutAria: string;
    logWearAria: string;
    mainNavAria: string;
    unknownPerfume: string;
    defaultMemberName: string;
    storyFallbackTitle: string;
    switchLanguageAria: string;
    adminPanel: string;
    dataRightsButton: string;
    documentTitle: string;
};
  authErrors: {
    backend_not_configured: string;
    email_in_use: string;
    weak_password: string;
    invalid_email: string;
    invalid_credential: string;
    too_many_requests: string;
    unverified: string;
    terms_required: string;
    generic: string;
    popup_closed: string;
    popup_blocked: string;
    provider_not_enabled: string;
    account_exists_different: string;
  };
  admin: {
    exitShop: string;
    tabAnalytics: string;
    tabCatalog: string;
    tabReviews: string;
    tabFlags: string;
    funnelTitle: string;
    funnelSubtitle: string;
    conversionRate: string;
    funnelQ1: string;
    funnelQ3: string;
    funnelQ5: string;
    funnelQ7: string;
    funnelResult: string;
    funnelStepCount: string;
    chart1Kicker: string;
    chart1Title: string;
    chart1Subtitle: string;
    tooltipSprays: string;
    seriesSprays: string;
    seriesUsers: string;
    chart2Kicker: string;
    chart2Subtitle: string;
    seriesBottles: string;
    clicksTitle: string;
    clicksSubtitle: string;
    refresh: string;
    clicksEmpty: string;
    dataBelumCukup: string;
    clicksFromServer: string;
    thPerfume: string;
    thTime: string;
    catalogTitle: string;
    catalogSubtitle: string;
    catalogSearch: string;
    editPerfumeTitle: string;
    deletePerfumeTitle: string;
    reviewsTitle: string;
    reviewsSubtitle: string;
    filterPending: string;
    filterAll: string;
    reviewApproved: string;
    reviewPendingBadge: string;
    reviewsEmpty: string;
    reviewBy: string;
    reviewLongevity: string;
    approve: string;
    suspend: string;
    deletePermanentTitle: string;
    // Fase N10 (W-20): konfirmasi sebelum hapus di Admin.
    confirmDeleteTitle: string;
    confirmDeleteBodyPerfume: string;
    confirmDeleteBodyReview: string;
    confirmDeleteButton: string;
    confirmDeleteCancel: string;
    confirmDeleteReviewLabel: string;
    cancelButton: string;
    exportCsv: string;
    flagsTitle: string;
    flagsSubtitle: string;
    flagsReadOnlyNote: string;
    formEditTitle: string;
    formAddTitle: string;
    formName: string;
    formNameExample: string;
    formBrand: string;
    formBrandExample: string;
    formFamily: string;
    formErrorNameRequired: string;
    formErrorBrandRequired: string;
    formErrorSourceUrlRequired: string;
    formErrorSummary: string;
    formSourceUrlLabel: string;
    formOrigin: string;
    formOriginLocal: string;
    formOriginIntl: string;
    formPrice: string;
    formSize: string;
    formNotes: string;
    formSave: string;
    formAdd: string;
    headerTitle: string;
    thClickId: string;
    thSource: string;
    thPerfumeBrand: string;
    thOfficialPrice: string;
    thHeatFit: string;
    crudKicker: string;
    formNotesTopExample: string;
    formNotesHeartExample: string;
    formNotesBaseExample: string;
    headerSubtitle: string;
    statClicks: string;
    statReviews: string;
    statPendingReviews: string;
    tabOrders: string;
    ordersTitle: string;
    ordersSubtitle: string;
    ordersEmpty: string;
    ordersLoading: string;
    ordersLoadError: string;
    tabShared: string;
    sharedTitle: string;
    sharedSubtitle: string;
    sharedEmpty: string;
    sharedLoading: string;
    sharedLoadError: string;
    thStory: string;
    thAuthor: string;
    thSharedStatus: string;
    thReports: string;
    thSharedDate: string;
    sharedActive: string;
    sharedRevoked: string;
    revokeSharedButton: string;
    sharedRevokedToast: string;
    sharedRevokeFailed: string;
    thOrder: string;
    thBuyer: string;
    thItems: string;
    thTotal: string;
    thOrderStatus: string;
    thDate: string;
    advanceButton: string;
    cancelOrderButton: string;
    trackingPlaceholder: string;
    trackingSaved: string;
    // Admin Surge shell (work/admin-surge): navigasi sidebar + Products.
    navDashboard: string;
    navCatalog: string;
    navBrands: string;
    navProducts: string;
    navReviews: string;
    navOrders: string;
    navShared: string;
    navFlags: string;
    navMenuOpen: string;
    navMenuClose: string;
    sidebarRole: string;
    productsComingSoon: string;
    productsTitle: string;
    productsSubtitle: string;
    productsDummyNotice: string;
    productsRealStatus: string;
    productsEmpty: string;
    productsThProduct: string;
    productsThSize: string;
    productsThStatus: string;
    productsThPreview: string;
    // Admin Surge full (work/admin-surge-full): sidebar/header/palette,
    // dashboard 4 KPI + chart, pagination, Settings.
    navSettings: string;
    navSystem: string;
    storeSwitcherCurrent: string;
    sidebarSearch: string;
    sidebarSearchNoResult: string;
    collapseSidebar: string;
    expandSidebar: string;
    headerStore: string;
    headerAttention: string;
    headerAllGood: string;
    headerSearchButton: string;
    headerNotifications: string;
    notificationsEmpty: string;
    paletteTitle: string;
    palettePlaceholder: string;
    palettePages: string;
    palettePerfumes: string;
    paletteHint: string;
    paletteEmpty: string;
    catalogSubAll: string;
    catalogSubPublished: string;
    catalogSubDraft: string;
    productsSubAll: string;
    productsSub5: string;
    productsSub10: string;
    dashWelcome: string;
    dashWelcomeSub: string;
    dashRangeLabel: string;
    dashRange7: string;
    dashRange30: string;
    dashRange90: string;
    dashRangeAll: string;
    dashExport: string;
    dashNewProduct: string;
    dashVsPrevious: string;
    dashTrendNew: string;
    dashTrendNoData: string;
    statOrders: string;
    statOrdersSub: string;
    chartVelocityTitle: string;
    chartVelocitySubtitle: string;
    chartTopCategories: string;
    chartTopCategoriesSub: string;
    chartViewAll: string;
    stocksTitle: string;
    stocksSubtitle: string;
    stocksAll: string;
    stocksPublished: string;
    stocksDraft: string;
    stocksReview: string;
    paginationRowsPerPage: string;
    paginationOf: string;
    paginationPrev: string;
    paginationNext: string;
    catalogPhotoVerified: string;
    catalogPhotoMissing: string;
    photoUploadDrive: string;
    photoUploadDriveNote: string;
    photoUploadDriveSetupMissing: string;
    photoUploadDriveUploading: string;
    photoUploadDriveSuccess: string;
    photoUploadDriveErrorNotImage: string;
    photoUploadDriveErrorPopupBlocked: string;
    photoUploadDriveErrorPopupClosed: string;
    photoUploadDriveErrorAccessDenied: string;
    photoUploadDriveErrorUpload: string;
    photoUploadDriveErrorPermission: string;
    photoUploadDriveErrorGis: string;
    photoUploadDriveErrorToken: string;
    photoPickDrive: string;
    photoPickDriveSetupMissing: string;
    photoPickDrivePicking: string;
    photoPickDriveSuccess: string;
    photoPickDriveErrorNoApiKey: string;
    photoPickDriveErrorPickerLoad: string;
    photoPickDriveErrorToken: string;
    photoPickDriveErrorPermission: string;
    photoPickDriveErrorFailed: string;
    photoPickDriveCancelled: string;
    productsTabAll: string;
    productsTab5: string;
    productsTab10: string;
    ordersTabAll: string;
    ordersTabBaru: string;
    ordersTabDibayar: string;
    ordersTabDikirim: string;
    ordersTabSelesai: string;
    ordersTabBatal: string;
    settingsTitle: string;
    settingsSubtitle: string;
    settingsGeneralTab: string;
    settingsStoreName: string;
    settingsContactEmail: string;
    settingsTimezone: string;
    settingsCurrency: string;
    settingsLanguage: string;
    settingsReadOnlyNote: string;
    // Admin Surge sections (Inventory/Customers/Categories/Promotions/Analytics, Settings sub-pages).
    navInventory: string;
    navInventoryLedger: string;
    navInventoryReorder: string;
    navInventoryPurchase: string;
    navCustomers: string;
    navCustomersAll: string;
    navCustomersGroups: string;
    navCategories: string;
    navPromotions: string;
    navAnalytics: string;
    inventoryTitle: string;
    inventorySubtitle: string;
    inventoryLedgerTitle: string;
    inventoryLedgerBody: string;
    inventoryReorderTitle: string;
    inventoryReorderBody: string;
    inventoryPurchaseTitle: string;
    inventoryPurchaseBody: string;
    customersTitle: string;
    customersSubtitle: string;
    customersTabAll: string;
    customersTabGroups: string;
    customersThEmail: string;
    customersThName: string;
    customersThJoined: string;
    customersEmpty: string;
    customersGroupsTitle: string;
    customersGroupsBody: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    categoriesThCategory: string;
    categoriesThCount: string;
    categoriesThShare: string;
    categoriesEmpty: string;
    categoriesViewCatalog: string;
    promotionsTitle: string;
    promotionsSubtitle: string;
    promotionsThCode: string;
    promotionsThDiscount: string;
    promotionsThMin: string;
    promotionsThStatus: string;
    promotionsEmpty: string;
    promotionsActive: string;
    promotionsInactive: string;
    promotionsNoMin: string;
    settingsTeamTab: string;
    settingsPaymentsTab: string;
    settingsNotificationsTab: string;
    settingsBillingTab: string;
    settingsLocationsTab: string;
    settingsSuppliersTab: string;
    settingsTeamTitle: string;
    settingsTeamBody: string;
    settingsTeamAdmin: string;
    settingsTeamRole: string;
    settingsTeamNote: string;
    settingsPaymentsTitle: string;
    settingsPaymentsBody: string;
    settingsPaymentsNote: string;
    settingsNotificationsTitle: string;
    settingsNotificationsBody: string;
    settingsBillingTitle: string;
    settingsBillingBody: string;
    settingsLocationsTitle: string;
    settingsLocationsBody: string;
    settingsSuppliersTitle: string;
    settingsSuppliersBody: string;
    customersLoading: string;
    customersLoadError: string;
    promotionsLoading: string;
    promotionsLoadError: string;
    formSectionGeneral: string;
    formSectionMedia: string;
    formSectionVariants: string;
    formSectionStatus: string;
    formSectionOrganization: string;
    // Brands + rombak form parfum (perintah founder 29 Nov 2026).
    brandsTitle: string;
    brandsSubtitle: string;
    brandsLoading: string;
    brandsLoadError: string;
    brandsEmpty: string;
    brandsAdd: string;
    brandsThName: string;
    brandsThOrigin: string;
    brandsThActions: string;
    brandsFormName: string;
    brandsFormSave: string;
    brandsFormCancel: string;
    brandsFormEdit: string;
    brandsNameRequired: string;
    formSectionAffiliate: string;
    formAffiliateShopee: string;
    formAffiliateTokopedia: string;
    formAffiliateHint: string;
    formBrandEmptyNote: string;
    formBrandLegacyNote: string;
    formFamilySecondaryHint: string;
    formVariantsAdd: string;
    formVariantsRemove: string;
    formVariantsMaxNote: string;
    formVariantDefault: string;
    formBackToCatalog: string;
    filterEmpty: string;
  };
  stateViews: {
    loadingLabel: string;
    errorTitle: string;
    errorBody: string;
    retryLabel: string;
    emptyFilterTitle: string;
    emptyFilterBody: string;
    emptyFilterBodyQuery: string;
    clearFiltersLabel: string;
    notFoundTitle: string;
    notFoundBody: string;
    backToCatalogLabel: string;
    emptyHomeTitle: string;
    emptyHomeBody: string;
    browseCatalogLabel: string;
    offlineTitle: string;
    offlineBody: string;
    previewBarLabel: string;
    previewBarSelectLabel: string;
    previewBarExit: string;
    previewStateEmpty: string;
    previewStateEmptyFilter: string;
    previewStateLoading: string;
    previewStateError: string;
    previewStateOffline: string;
    previewStateDestructive: string;
  };
  legalModal: {
    closeAria: string;
    kicker: string;
    title: string;
    subtitle: string;
    tabDataRights: string;
    tabContact: string;
    contactDpoTitle: string;
    contactDpoName: string;
    contactDpoResponse: string;
    contactOfficeTitle: string;
    contactOfficeName: string;
    contactOfficeAddress: string;
    exporting: string;
    downloadData: string;
    exportSuccess: string;
    erasureTitle: string;
    erasureBody: string;
    deletionSuccess: string;
    deleteConfirmBefore: string;
    deleteConfirmAfter: string;
    destroyButton: string;
    portabilityTitle: string;
    portabilityBody: string;
    exportIncludesServer: string;
    exportError: string;
    deletionNeedsRelogin: string;
    deletionError: string;
  };
  legalPage: {
    backHome: string;
    tabPrivacy: string;
    tabTerms: string;
    tabAffiliate: string;
    tabFaq: string;
    privacyTitle: string;
    privacyIntro: string;
    privacyS1H: string;
    privacyS1B: string;
    privacyS2H: string;
    privacyS2B: string;
    privacyS3H: string;
    privacyS3B: string;
    privacyS4H: string;
    privacyS4B: string;
    privacyS5H: string;
    privacyS5B: string;
    // Fase N10 (C-05): kebijakan cookie sebagai bagian ke-6 Privasi.
    privacyS6H: string;
    privacyS6B: string;
    termsTitle: string;
    termsIntro: string;
    termsS1H: string;
    termsS1B: string;
    termsS2H: string;
    termsS2B: string;
    termsS3H: string;
    termsS3B: string;
    termsS4H: string;
    termsS4B: string;
    affiliateTitle: string;
    affiliateIntro: string;
    affiliateS1H: string;
    affiliateS1B: string;
    affiliateS2H: string;
    affiliateS2B: string;
    affiliateS3H: string;
    affiliateS3B: string;
    faqTitle: string;
    faqIntro: string;
    faqQ1: string;
    faqA1: string;
    faqQ2: string;
    faqA2: string;
    faqQ3: string;
    faqA3: string;
    faqQ4: string;
    faqA4: string;
    faqQ6: string;
    faqA6: string;
    faqQ7: string;
    faqA7: string;
    // Fase N10 (C-04): tanggal terakhir diperbarui per tab legal.
    lastUpdated: string;
    updatedPrivacyDate: string;
    updatedLegacyDate: string;
  };
  authModal: {
    titleSignin: string;
    titleSignup: string;
    subtitleSignin: string;
    subtitleSignup: string;
    tabSignin: string;
    tabSignup: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    consentPrefix: string;
    consentMiddle: string;
    consentSuffix: string;
    termsLink: string;
    privacyLink: string;
    submitSignin: string;
    submitSignup: string;
    /** Fase N11 (W-48): label tombol submit saat pengiriman berjalan. */
    submitting: string;
    authBack: string;
    authSwitchToSignup: string;
    authSwitchToSignin: string;
    providerGoogle: string;
    providerApple: string;
    providerDivider: string;
    resendVerification: string;
    verificationResent: string;
    /** Fase N7 (A6): aturan kata sandi live — hanya aturan Firebase yang
        benar-benar diberlakukan (minimal 6 karakter). */
    passwordRulesTitle: string;
    passwordMinLength: string;
    passwordRuleMet: string;
    passwordRuleUnmet: string;
  };
  buySheet: {
    opsiPembelianRepurchaseResmi: string;
    opsiPembelianKatalog: string;
    beliDiEcommerce: string;
    hargaReferensi: string;
    pilihMitraMarketplaceResmi: string;
    beliResmiDiShopeeMall: string;
    beliResmiDiTokopediaOfficial: string;
    kamiBisaMenerimaKomisiJikaKamuMembel: string;
    originTierLocal: string;
    originTierGlobal: string;
    addToBag: string;
  };
  catalogView: {
    katalogTerkurasi: string;
    eksplorasiKoleksiParfum: string;
    menampilkan0DariTotal1Parfum: string;
    cariNamaParfumBrandAtauNotesCthBerg: string;
    clearLabel: string;
    semuaAroma: string;
    filterAktif: string;
    hapusSemua: string;
    filterHeading: string;
    sesuaikanKriteriaPencarianParfum: string;
    hapus: string;
    tampilkan0Parfum: string;
    hargaReferensi: string;
    sortLabel: string;
    sortOptions: Array<{ value: string; label: string }>;
    sortHeading: string;
    occasionHeading: string;
    occasionOptions: Array<{ value: CanonicalOccasionTag; label: string }>;
    searchLabel: string;
    heroEyebrow: string;
    heroSeeAll: string;
    heroViewDetail: string;
    tilesTitle: string;
    suggestionsLabel: string;
    suggestionPerfume: string;
    suggestionFamily: string;
    suggestionNote: string;
    searchEmptyTitle: string;
    searchTrySuggestion: string;
    familyEmptyTitle: string;
    familyEmptyBody: string;
    drawerReset: string;
    drawerApply: string;
    removeFilterAria: string;
    originHeading: string;
    familyHeading: string;
    concentrationHeading: string;
    brandHeading: string;
    priceHeading: string;
    priceMinLabel: string;
    priceMaxLabel: string;
    priceMinPlaceholder: string;
    priceMaxPlaceholder: string;
    priceReset: string;
    priceAllLabel: string;
    hideFilters: string;
    showFilters: string;
    filtersHiddenNote: string;
    viewAll: string;
    popupApply: string;
    popupSearchPlaceholder: string;
    popupNoOptions: string;
    selectedSuffix: string;
    originNoData: string;
    genderHeading: string;
    genderFeminine: string;
    genderMasculine: string;
    genderUnisex: string;
    genderNoData: string;
    yearHeading: string;
    yearNoData: string;
    reviewHeading: string;
    reviewNoData: string;
    reviewAndUp: string;
    originLocal: string;
    originIntlChip: string;
    originIntlLabel: string;
    emptyTitle: string;
    emptyBody: string;
    clearAllFilters: string;
    toggleWishlistTitle: string;
    saveToWishlistAria: string;
    buyButton: string;
    buyButtonAria: string;
    priceEstimateTitle: string;
    addToCompareTitle: string;
    addToCompareAria: string;
    compareModeToggle: string;
    compareModeToggleAria: string;
    compareShort: string;
    compareModeActiveHint: string;
    compareSelectedLabel: string;
    historyLabel: string;
  };
  compareTray: {
    bukaKomparasi: string;
    trayAria: string;
    removeTitle: string;
    removeAria: string;
    slotLabel: string;
  };
  compareView: {
    komparasiSisiKeSisi: string;
    bandingkanKarakterKomposisiKetahanan: string;
    dari3SlotParfumAktif: string;
    // Fase N10 (J-10/W-38): singular/plural "1 note sama".
    sharedNoteSingular: string;
    sharedNotePlural: string;
    modeSorotPerbedaanAktif: string;
    sorotPerbedaanSaja: string;
    tambahParfum: string;
    bandingkanParfum: string;
    geserTabelUntukMelihatRincian: string;
    kesesuaianIklimPanas: string;
    sangatCocokCuacaPanas: string;
    cocokRuangAcMalam: string;
    hargaNilaiMl: string;
    pilihParfumUntukDibandingkan: string;
    bandingkanPiramidaAromaSpesifikasiMaks: string;
    cariNamaAtauBrandParfum: string;
    tidakAdaParfumYangCocok: string;
    tutup: string;
    buyOnShopee: string;
    buyOnTokopedia: string;
    originTierHeading: string;
    longevityProjectionHeading: string;
    shoppingActionsHeading: string;
    highlightNotesLabel: string;
    sharedNoteLabel: string;
    removeTitle: string;
    addSlotButton: string;
    highlightNotesExplanation: string;
    perBottleSize: string;
  };
  libraryView: {
    koleksiPribadi: string;
    segmentWardrobe: string;
    segmentJournal: string;
    lemariWewangianScentDna: string;
    botolAktif: string;
    favorit: string;
    valuasiKoleksi: string;
    tambahBotolKeLemari: string;
    sedangDipakai: string;
    favorit2: string;
    kenanganBotolHabis: string;
    dashboardScentDna: string;
    shelfButtonWearing: string;
    shelfButtonFavorites: string;
    shelfButtonMemories: string;
    botolAktifYangSaatIniTersediaDiMeja: string;
    bukaBukuHarianCerita: string;
    menipis20: string;
    dipakai: string;
    editVolume: string;
    wewangianYangMenarikMinatmuDanInginK: string;
    hapusDariWishlist: string;
    sudahPunyaPindahKeLemari: string;
    cobaDulu: string;
    lihatDetail: string;
    wewangianYangMenjadiIdentitasKhasDan: string;
    aromaKhasYangSelaluMemberiRasaTenang: string;
    catatanDiary: string;
    arsipBotolYangTelahKosongAtauAromaM: string;
    habis0Ml: string;
    telahDisemprotSebanyak0KaliSelamaMen: string;
    profilScentDnaMembutuhkanMinimal3Par: string;
    tambahkanMinimal3ParfumKeLemarimuUnt: string;
    lihatWishlistDiDiscover: string;
    profilDnaAromaPribadi: string;
    karakterUtama0Devotee: string;
    memuatVisualisasiRadar: string;
    kesesuaianIklimTropisIndonesia: string;
    siangTerikOutdoorTropis: string;
    ruangBerAcSeharianKantor: string;
    malamHariCuacaHujan: string;
    totalVolumeTersisa: string;
    rataRataSisaIsiBotol: string;
    totalNilaiKoleksi: string;
    tambahParfumKeLemarimu: string;
    kurasiKoleksiBotolParfumPersonalmu: string;
    pilihDariKatalog0Kurasi: string;
    pilihUkuranBotolMl: string;
    ukuranPenuhMl: string;
    editVolumeSisaBotol: string;
    perbaruiSisaVolumeCairanBotolParfum: string;
    favoriteToggleTitle: string;
    saveToFavoriteAria: string;
    favoriteBadgeAria: string;
    dnaMatchBadge: string;
    openDetails: string;
    chooseCatalogData: string;
    remainingLiquidLabel: string;
    fullSizeLabel: string;
    percentRemaining: string;
    saveBottleToWardrobe: string;
    dnaRecsHeading: string;
    dnaRecsSubtitle: string;
    searchCatalogLabel: string;
    brandNameLabel: string;
    variantNameLabel: string;
    duplicateNotice: string;
    initialStatusLabel: string;
    markFavoriteLabel: string;
    makeFavoriteLabel: string;
    deleteBottleLabel: string;
    searchPlaceholder: string;
    brandExamplePlaceholder: string;
    variantExamplePlaceholder: string;
    coverPhotoLabel: string;
    coverPhotoHint: string;
    coverPhotoRemove: string;
    coverPhotoError: string;
    coverPhotoAlt: string;
  };
  wishlistView: {
    title: string;
    edit: string;
    done: string;
    backToLibrary: string;
    emptyTitle: string;
    exploreCatalog: string;
    removeFromWishlist: string;
    sizeSheetTitle: string;
    sizeSheetSubtitle: string;
    addToLibrary: string;
  };
  // Discover (Des 2026) — hub penemuan: kartu ke layar-layar penemuan.
  // 16 Des 2026 (perintah founder): + Dari Lemari Kamu sebagai kartu
  // kedua (baris pertama di bawah "Jalan lain").
  discoverView: {
    title: string;
    intro: string;
    heroCta: string;
    otherWaysHeading: string;
    finderTitle: string;
    finderBody: string;
    fromShelfTitle: string;
    fromShelfBody: string;
    curatorTitle: string;
    curatorBody: string;
    tryItFirstTitle: string;
    tryItFirstBody: string;
    wishlistTitle: string;
    wishlistBody: string;
  };
  // Dari Lemari Kamu (16 Des 2026) — rekomendasi kemiripan dari parfum
  // yang sudah dicintai; alasan notes bersama, tanpa persen/skor tampil.
  fromShelfView: {
    title: string;
    intro: string;
    progressNone: string;
    progressOne: string;
    progressTwo: string;
    progressThree: string;
    slotEmpty: string;
    removePick: string;
    clearPicks: string;
    share: string;
    shareCopied: string;
    shareFailed: string;
    fromLemariHeading: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchNoResults: string;
    resultsHeading: string;
    resultsCountOne: string;
    resultsCountMany: string;
    reasonsLabel: string;
    refineHeading: string;
    tabAll: string;
    tabTop: string;
    tabHeart: string;
    tabBase: string;
    genderAll: string;
    sortLabel: string;
    sortMatch: string;
    sortName: string;
    clearFilters: string;
    removeFilter: string;
    emptyNoPicksTitle: string;
    emptyNoPicksBody: string;
    emptyNoMatchesTitle: string;
    emptyNoMatchesBody: string;
    emptyNoMatchesCta: string;
    emptyFilteredNotes: string;
    emptyFilteredGender: string;
    emptyFilteredBoth: string;
  };
  fragranceLibrary: {
    title: string;
    subtitle: string;
  };
  curatorView: {
    title: string;
    intro: string;
    backLabel: string;
    inputPlaceholder: string;
    inputLabel: string;
    send: string;
    you: string;
    curator: string;
    exampleLabel: string;
    openFinder: string;
    viewDetail: string;
    validatedLabel: string;
    rephrasedLabel: string;
    exampleQuestion: string;
    exampleHeadline: string;
    exampleGuidance: string;
    exampleRainNote: string;
    askCuratorLink: string;
  };
  profileView: {
    title: string;
    editProfile: string;
    signIn: string;
    guestName: string;
    guestSubtitle: string;
    memberSince: string;
    orders: string;
    scentDna: string;
    tryItFirst: string;
    settings: string;
    inbox: string;
    inboxSub: string;
    membership: string;
    membershipSub: string;
    visibility: string;
    about: string;
    aboutSub: string;
    legalHeading: string;
    shortcutsLabel: string;
    backToHome: string;
  };
  streakInvite: {
    cardLabel: string;
    cardLabelSingular: string;
    shareButton: string;
    shareSheetTitle: string;
    shareText: string;
    shareTextSingular: string;
    shareAction: string;
    copyText: string;
    copied: string;
    todayPending: string;
    todayDone: string;
    weekStripSummary: string;
    guestTitle: string;
    guestBody: string;
    emptyTitle: string;
    emptyBody: string;
    inviteHeading: string;
    inviteRowSub: string;
    inviteSheetTitle: string;
    inviteBody: string;
    inviteTransparency: string;
    copyLink: string;
    shareLink: string;
    inviteShareText: string;
    noHandleTitle: string;
    noHandleBody: string;
    qrAlt: string;
    invitedBy: string;
    statHeading: string;
    statCurrentLabel: string;
    statLongestLabel: string;
    statDays: string;
    statDaysSingular: string;
    momentDayTitle: string;
    momentExtendBody: string;
    momentRestartBody: string;
    momentStartBody: string;
    momentDismiss: string;
  };
  username: {
    label: string;
    set: string;
    invalid: string;
    checking: string;
    available: string;
    taken: string;
    checkFailed: string;
    saveFailed: string;
    race: string;
  };
  editProfileView: {
    title: string;
    changePhoto: string;
    photoUnavailable: string;
    nameLabel: string;
    emailLabel: string;
    emailHint: string;
    save: string;
    saved: string;
    backToProfile: string;
    signInRequired: string;
    nameRequired: string;
  };
  settingsView: {
    title: string;
    email: string;
    changePassword: string;
    passwordSent: string;
    passwordFailed: string;
    linkedAccounts: string;
    language: string;
    privacy: string;
    privacySub: string;
    visibility: string;
    notifications: string;
    notificationsSub: string;
    about: string;
    deleteAccount: string;
    signOut: string;
    backToProfile: string;
    guestEmailSub: string;
  };
  languageView: {
    title: string;
    subtitle: string;
    english: string;
    indonesian: string;
    done: string;
  };
  inboxView: {
    title: string;
    emptyTitle: string;
    emptyBody: string;
    welcomeTitle: string;
    welcomeSub: string;
    backToProfile: string;
    backToInbox: string;
    articleP1: string;
    articleP2: string;
    articleP3: string;
    articleP4: string;
    shippedTitle: string;
    shippedSub: string;
  };
  /** Fase N7 (P2): onboarding first-run + kuesioner Finder. */
  onboardingView: {
    splashContinue: string;
    welcomeCopy: string;
    welcomeStart: string;
    welcomeSignIn: string;
    skip: string;
    openerTitle: string;
    continue: string;
    q1Step: string;
    q1Title: string;
    q1Sub: string;
    q1All: string;
    q1Male: string;
    q1Female: string;
    q1Unknown: string;
    q2Step: string;
    q2Title: string;
    q2Sub: string;
    q2Woody: string;
    q2Floral: string;
    q2Fresh: string;
    q2Amber: string;
    q2Rainy: string;
    q2Night: string;
    doneTitle: string;
    doneExplore: string;
  };
  /** Fase N7 (A12): layar konfirmasi masuk. */
  signedInView: {
    title: string;
    greeting: string;
    continue: string;
  };
  notificationsView: {
    title: string;
    intro: string;
    newReleases: string;
    orderUpdates: string;
    orderUpdatesNote: string;
    reminderLabel: string;
    reminderWeek: string;
    reminderDay: string;
    reminderMinutes: string;
    phoneNote: string;
    confirm: string;
    saved: string;
    backToSettings: string;
  };
  visibilityView: {
    title: string;
    intro: string;
    optionEveryone: string;
    optionMembers: string;
    optionPrivate: string;
    note: string;
    saved: string;
    backToSettings: string;
  };
  aboutView: {
    title: string;
    versionLabel: string;
    licenseTitle: string;
    licenseBody: string;
    backToSettings: string;
  };
  membershipView: {
    title: string;
    statusLabel: string;
    statusActive: string;
    emailVerified: string;
    emailUnverified: string;
    memberSince: string;
    backToProfile: string;
    signInRequired: string;
  };
  ordersView: {
    title: string;
    emptyTitle: string;
    emptyBody: string;
    exploreCatalog: string;
    backToProfile: string;
    signInRequired: string;
    signInButton: string;
    statusBaru: string;
    statusDibayar: string;
    statusDikirim: string;
    statusSelesai: string;
    statusBatal: string;
    cancelOrder: string;
    cancelConfirmTitle: string;
    cancelConfirmBody: string;
    cancelConfirmButton: string;
    cancelKeepButton: string;
    cancelledToast: string;
    cancelFailed: string;
    detailTitle: string;
    itemsLabel: string;
    shippingLabel: string;
    trackingLabel: string;
    noTracking: string;
    paymentLabel: string;
    midtransLabel: string;
    orderDateLabel: string;
    viewDetail: string;
    backToList: string;
  };
  scentDnaView: {
    title: string;
    backToProfile: string;
    // Fase N10 (P15 + J-02): halaman tenang DNA dari Profil.
    gateTitle: string;
    gateBodyPublished: string;
    gateBodyCustom: string;
    gateProgress: string;
    sentenceDominant: string;
    sentenceShare: string;
    shareListLabel: string;
    dimNotesFamily: string;
    dimLongevity: string;
    dimGender: string;
    longevityBandUnder2h: string;
    longevityBand2to4h: string;
    longevityBand4to6h: string;
    longevityBand6to8h: string;
    longevityBandOver8h: string;
    genderFeminine: string;
    genderMasculine: string;
    genderUnisex: string;
  };
  logWear: {
    catatPemakaianAromaLogWear: string;
    kurangkanCairanBotolLacakKebiasaanSem: string;
    pemakaianBerhasilDicatat: string;
    dikurangkanDariBotolmu: string;
    belumAdaBotolAktifDiLemarimuSilakan: string;
    pilihBotolDariLemarimu: string;
    jumlahSemprotan: string;
    konteksAcaraPemakaian: string;
    suasanaHatiMood: string;
    cuacaSaatDipakai: string;
    mendapatPujianDariOrangLainHariIni: string;
    catatanSingkatOpsional: string;
    cthDisemprotDiKemejaPutihTahan6Jam: string;
    simpanCatatanPemakaian: string;
    decreaseSprays: string;
    increaseSprays: string;
  };
  lowBottle: {
    statusSisaBotolParfum: string;
    tandaiHabis: string;
  };
  productDetail: {
    kembaliKeKatalog: string;
    kurasiIndependenSenstoria: string;
    piramidaAroma: string;
    strukturKomposisiNotesTigaBaris: string;
    validasiKomunitas: string;
    ulasanPemakaiNyataVsKlaimResmiBrand: string;
    klaimResmiBrand: string;
    sumberMateriPeluncuranResmiBrand: string;
    helpfulCount: string;
    hargaBelumTersedia: string;
    dataPemakaiSenstoria: string;
    ulasanKomunitas: string;
    ketahananNyataKulit: string;
    proyeksiAroma: string;
    bersediaMembeliBotolPenuhKembali: string;
    belumCukupUlasan: string;
    memerlukanMinimal5UlasanTerpublikasiU: string;
    evaluasiKomunitasIndependen: string;
    ulasanMultiKriteriaCeritaAroma: string;
    dataKetahananNyataKulitJejakAromaDan: string;
    tulisCerita: string;
    tulisUlasanParfumIni: string;
    rataRataKomunitas: string;
    ulasan: string;
    ketahananKulit: string;
    konsensusIklimTropis: string;
    jejakAromaSillage: string;
    ramahRuangTertutupAc: string;
    niatBeliUlang: string;
    pastiBeliLagi: string;
    tingkatKepuasanTinggi: string;
    ulasanPengguna0: string;
    belumAdaUlasanTerperinciUntukWewangia: string;
    tulisUlasanPertama: string;
    aromaSerupaDalamKeluarga0: string;
    // Tahap 0 (26 Nov 2026, B-04): pesan jujur saat tidak ada parfum lain
    // dalam keluarga yang sama (mis. Enchantée satu-satunya Floral).
    aromaSerupaKosong0: string;
    lihatSemuaDiKatalog: string;
    inWishlist: string;
    addWishlist: string;
    inComparison: string;
    compareAction: string;
    shareScentTitle: string;
    readMore: string;
    showLess: string;
    tropicalClimate: string;
    heatScore: string;
    buyShopeeMall: string;
    buyTokopediaOfficial: string;
    repurchaseLabel: string;
    repurchaseYes: string;
    repurchaseMaybe: string;
    formatLabel: string;
    fullBottle: string;
    decantFormat: string;
    addBottleTitle: string;
    addBottleSubtitle: string;
    chooseSizeTitle: string;
    chooseSizeSubtitle: string;
    bottleAddedTitle: string;
    bottleAddedBody: string;
    saveBottle: string;
    shareScentHeading: string;
    promoFreeNote: string;
    durabilityLabel: string;
    projectionLabel: string;
    tropicalGuideHeading: string;
    iklimTanpaData: string;
    climateOutdoor: string;
    climateOutdoorTip: string;
    climateOffice: string;
    climateOfficeTip: string;
    climateNight: string;
    climateNightTip: string;
    buyViaPartners: string;
    addToWardrobe: string;
    reviewSillageLabel: string;
    addToBag: string;
    addedToBag: string;
    furtherExploration: string;
    bottleStatusLabel: string;
    linkCopied: string;
    linkCopyFailed: string;
    copyLinkSummary: string;
    shareWhatsApp: string;
    prosLabel: string;
    consLabel: string;
    projectionLevel: string;
    pyramidBaseDuration: string;
    pyramidHeartDuration: string;
    pyramidTopDuration: string;
    pyramidTopLabel: string;
    pyramidHeartLabel: string;
    pyramidBaseLabel: string;
    // 15 Des 2026 (referensi Dossier): penjelasan awam per tingkat
    // piramida + label pill karakter aroma (dari family saja).
    pyramidTopExplainer: string;
    pyramidHeartExplainer: string;
    pyramidBaseExplainer: string;
    scentCharacter: string;
    shareButton: string;
    // Fase N4 (D1/D5/D6): panduan ukuran, accordion detail produk,
    // CTA tulis ulasan di slider 0 ulasan.
    sizeGuideTitle: string;
    sizeGuideSubtitle: string;
    sizeGuideLink: string;
    sizeGuide30Title: string;
    sizeGuide30Desc: string;
    sizeGuide50Title: string;
    sizeGuide50Desc: string;
    sizeGuide100Title: string;
    sizeGuide100Desc: string;
    sizeGuideAvailable: string;
    productDetailsTitle: string;
    detailRowConcentration: string;
    detailRowSize: string;
    detailRowPrice: string;
    detailRowFamily: string;
    detailRowOrigin: string;
    detailRowYear: string;
    detailRowBrandClaims: string;
    detailWriteReview: string;
    detailSearchPill: string;
    detailSearchAria: string;
    detailShareProduct: string;
    detailBagAria: string;
    detailGalleryLabel: string;
    detailGalleryPhoto: string;
    detailGalleryNotes: string;
    detailGallerySecondPhoto: string;
    detailSlideOf: string;
    detailMainNotes: string;
    detailAccordionNotes: string;
    detailAccordionAbout: string;
    detailAccordionBuying: string;
    detailAccordionFaq: string;
    detailIntensityLabel: string;
    detailIntensityLevel1: string;
    detailIntensityLevel2: string;
    detailIntensityLevel3: string;
    detailIntensityLevel4: string;
    detailIntensityNoData: string;
    detailLongevityExpected: string;
    detailLongevityNoData: string;
    detailGenderRow: string;
    detailBuyingFullSize: string;
    detailBuyingDecant: string;
    detailBuyingGated: string;
    detailFaqQ1: string;
    detailFaqA1: string;
    detailFaqQ2: string;
    detailFaqA2: string;
    detailFaqQ3: string;
    detailFaqA3: string;
    detailYouMightLove: string;
    detailYouMightLoveSub: string;
    detailYouMightLoveEmpty: string;
    detailLayeringTitle: string;
    detailLayeringSub: string;
    detailLayeringPair: string;
    detailSharedNotes: string;
    detailSizeNoData: string;
  };
  review: {
    tulisUlasanParfumKomunitas: string;
    bantuSesamaPecintaAromaDenganDataPem: string;
    ulasanMultiKriteriaTerverifikasi: string;
    ulasanBerhasilDipublikasikan: string;
    terimaKasihAtasKontribusiObjektifmuUn: string;
    parfumYangDiulas: string;
    skorKeseluruhanRating: string;
    luarBiasaMasterpiece: string;
    sangatBagus: string;
    lumayanStandar: string;
    diBawahEkspektasi: string;
    mengecewakan: string;
    dayaTahanNyataKulitLongevity: string;
    jejakAromaSillageProyeksi: string;
    formatYangKamuPakai: string;
    botolPenuhFullBottle: string;
    decantTravelSize510Ml: string;
    sampleVial12Ml: string;
    niatBeliUlang: string;
    judulUlasan: string;
    ringkasanKesanUtamamuMisalGurihDanHa: string;
    ulasanLengkapWajib: string;
    ceritakanEvolusiAromaDariTopNotesHin: string;
    kelebihanPisahkanDenganKoma: string;
    kekuranganPisahkanDenganKoma: string;
    kebijakanIntegritasUlasanmuAkanTerbit: string;
    batal: string;
    kirimUlasanSekarang: string;
    prosExamplePlaceholder: string;
    consExamplePlaceholder: string;
  };
  diaryView: {
    catatanAroma: string;
    bukuHarianAromaMemori: string;
    bukuHarianSemprotCeritaAroma: string;
    catatSemprotan1TapOtomatisMengurangi: string;
    tulisCerita: string;
    tulisUlasanBaru: string;
    botolAktifDiLemari: string;
    pujianDiterima: string;
    pencatatanSpontan: string;
    rotasiTeratas: string;
    ceritaTersimpan: string;
    n1LogPemakaianHarian: string;
    n2CeritaAromaMemori: string;
    n3UlasanMultiKriteria: string;
    cariDiBukuHarianCerita: string;
    semuaParfum: string;
    aksiCepatPemakaian: string;
    catatSemprotanHariIni: string;
    // Fase N10 (B1): "Hari Ini" + Arsip di tab wear log.
    todayHeading: string;
    archiveHeading: string;
    noEntryToday: string;
    belumAdaBotolAktifDiLemariKoleksimu: string;
    bukaLemariKoleksi: string;
    semprotanBerhasilDicatatKeBukuHarian: string;
    pilihBotolYangDipakai: string;
    jumlahSemprotan: string;
    konteksAcara: string;
    cuacaRuangan: string;
    dapatPujianCompliment1: string;
    catatanSingkatOpsionalMisalAromanyaTe: string;
    simpanKeBukuHarian05Ml: string;
    riwayatSemprotTerkini: string;
    belumAdaCatatanPemakaianYangCocokDen: string;
    jadikanCerita: string;
    bukaEditorDraft: string;
    abadikanMemoriCeritaAromamu: string;
    aromaMemilikiKaitanPalingEratDenganM: string;
    mulaiMenulisCerita: string;
    pembuatCeritaAroma: string;
    tulisCatatanMemoriOlfaktif: string;
    menyimpan: string;
    tersimpan: string;
    parfumYangTerikatCeritaIni: string;
    judulCerita: string;
    contohHujanSoreDiKemangHangatnyaVani: string;
    suasanaHati: string;
    konteksAcara2: string;
    cuacaTempat: string;
    kisahNarasiMemori: string;
    ceritakanSuasanaHariItuSiapaYangAda: string;
    tagMomenPisahkanKoma: string;
    buangDraft: string;
    publikasikanCerita: string;
    linimasaCeritaMemoriAroma: string;
    belumAdaCeritaYangCocokDenganFilter: string;
    evaluasiKomunitasIndependen: string;
    ulasanMultiKriteriaTerverifikasi: string;
    bebasSponsorKomersialDataKetahananNya: string;
    belumAdaUlasanYangSesuaiDenganFilter: string;
    catatSemprotanHariIni2: string;
      defaultStoryTitle: string;
    storyLengthHint: string;
    deleteLogTitle: string;
    noDataYet: string;
    wearLogCount: string;
    storyCount: string;
    reviewCount: string;
    deleteStoryTitle: string;
    hapusCeritaJudul: string;
    hapusCeritaIsiNama: string;
    repurchaseLabel: string;
    repurchaseYes: string;
    repurchaseMaybe: string;
    usageFormatLabel: string;
    fullBottle: string;
    decantSample: string;
    prosLabel: string;
    consLabel: string;
    skinLongevityLabel: string;
    quickLogHint: string;
    privateBadge: string;
    tagPlaceholder: string;
};
  scentDna: {
    dataProfilScentDnaTidakValid: string;
    distribusiKeluargaOlfaktifTidakDapatD: string;
    dominasiScentDna: string;
    parfum: string;
    tambahkanMinimal3ParfumKeLemarimuUnt: string;
    jelajahiKatalog: string;
    distribusiKeluargaOlfaktif: string;
    lihatSebagaiTabelData: string;
    lihatSebagaiGrafikBatang: string;
    lihatTabel: string;
    lihatGrafik: string;
    petaPoligonRadarPandanganSekunder: string;
    tabelDistribusiKeluargaScentDna: string;
    proporsi: string;
    total: string;
    berdasarkan0Parfum: string;
    notesDominan: string;
    radarStyleCaption: string;
  };
  finderView: {
    penikmatKebebasanAroma: string;
    kamuMemilikiHidungYangAdaptifDanSiap: string;
    penjelajahHutanHujanAlamSegar: string;
    keseimbanganAntaraKesegaranSitrusYang: string;
    pencintaKehangatanSenjaNuansaManis: string;
    aromaVanilaRempahEksotisDanResinHang: string;
    pencintaHarmoniBotaniRomansaElegan: string;
    kelopakMawarMelatiLembutDanPeonyMemb: string;
    pencariKetenanganHerbalTehKontemporer: string;
    lavenderSageTehHijauDanRempahSejukM: string;
    kuratorAromaPersonal: string;
    preferensimuMencerminkanPemilihanWewang: string;
    ringkasanTasteProfileDisalinKePapanK: string;
    tasteProfileBerhasilDisimpanKeProfil: string;
    scentFinder6Dimensi: string;
    menghitungKecocokanAromamu: string;
    mencocokkanPreferensiDenganProfilWewan: string;
    kurasiTerkalibrasiSkor60: string;
    belumAdaKecocokanKuat: string;
    kombinasiParameterYangSangatKetatMisa: string;
    faktorPembatasTeridentifikasi: string;
    sertakanParfumYangDimiliki: string;
    sesuaikanJawabanKuis: string;
    hasilScentFinder6Dimensi: string;
    // Fase N10 (J-04): penjelasan seri — skor teratas yang sama.
    tieNote: string;
    kurasiWewangianYangSungguhCocok: string;
    dihitungSecaraDeterministikBerdasarkan: string;
    sertakanParfumYangSayaMiliki: string;
    hanyaBrandLokal: string;
    semuaAsalBrand: string;
    ubahPreferensi: string;
    profilSeleraAroma: string;
    pencintaAroma: string;
    tersalin: string;
    salinProfil: string;
    tersimpan: string;
    simpanKeAkun: string;
    rekomendasiUtama: string;
    kecocokanSangatTinggi: string;
    kecocokanBagus: string;
    rincian6DimensiKecocokanScoringBreakd: string;
    jumlahPoinDimensiSamaPersisDenganSko: string;
    penyesuaianBuktiKalibrasiAdjustment: string;
    karakterPiramidaNotes: string;
    mengapaCocokUntukmuGroundedEvidence: string;
    kemungkinanKurangCocokWeakestDimension: string;
    catatanIniDihitungSecaraDinamisDariD: string;
    diWishlist: string;
    simpanWishlist: string;
    diKomparasi: string;
    lihatDetailSpecs: string;
    beliResmiDiShopeeMall: string;
    alternatifTerkualifikasi: string;
    pilihanAlternatifYangMemenuhiStandar: string;
    disesuaikanDenganPreferensiBelanjaSpes: string;
    kurasiAlternatif: string;
    koleksiRekomendasiTeratasLainnya: string;
    pilihan: string;
    tutupRincian6d: string;
    rincianSkor6Dimensi: string;
    pertanyaan0Dari7: string;
    keluargaAromaApaYangPalingMenarikBag: string;
    pilihSatuAtauLebihKategoriAtauPilih: string;
    diManaKamuPalingSeringMemakaiParfum: string;
    suhuDanKelembapanIndonesiaSangatMemen: string;
    untukMomenApaKamuMencariParfumIni: string;
    mencocokkanKesantunanProyeksiDanKonsen: string;
    berapaLamaKetahananAromaYangKamuButu: string;
    ekspektasiRealistisMembantuMencocokkan: string;
    apaPreferensiEkspresiGenderUntukAroma: string;
    membantuMenyaringNuansaAromaMaskulinF: string;
    berapaRentangAnggaranYangKamuSiapkan: string;
    senstoriaMenampilkanHargaReferensiResm: string;
    adakahKarakteristikAromaYangInginKamu: string;
    karakteristikYangDipilihAkanDiberiPen: string;
    lewatiKuisLihatHasil: string;
    selesaiHitungRekomendasi: string;
    pertanyaanBerikutnya: string;
    climateLabel: string;
    climateOutdoor: string;
    climateIndoor: string;
    climateEvening: string;
    flexible: string;
    occasionLabel: string;
    occasionOffice: string;
    occasionDating: string;
    occasionFormal: string;
    occasionSport: string;
    longevityLabel: string;
    longevityLight: string;
    longevityModerate: string;
    longevityLong: string;
    budgetLabel: string;
    noDataFit: string;
    anyFit: string;
    saveWishlistTitle: string;
    detailSpecs: string;
    matchScore: string;
    adjustmentLabel: string;
    dimensionFitLabel: string;
    fitExplanation: string;
    savedAnswersNote: string;
    savedAnswersWarning: string;
    startOver: string;
    skippedRunNote: string;
    noAdjustmentNote: string;
    budgetConstraintNote: string;
    avoidancePenaltyNote: string;
    ownedExcludedNote: string;
    longevityTip: string;
    calibrationCapNote: string;
    runnersUpCount: string;
    radarCaption: string;
    loadingRadar: string;
    pyramidTopShort: string;
    pyramidHeartShort: string;
    pyramidBaseShort: string;
  };
  tryItFirstView: {
    kicker: string;
    title: string;
    subtitle: string;
    pillar1Title: string;
    pillar1Body: string;
    pillar2Title: string;
    pillar2Body: string;
    pillar3Title: string;
    pillar3Body: string;
    notesLabel: string;
    priceNote: string;
    detailButton: string;
    tabListLabel: string;
    tabFeed: string;
    tabInStock: string;
    tabUpcoming: string;
    searchPlaceholder: string;
    filterListLabel: string;
    filterAll: string;
    filterInStock: string;
    filterUpcoming: string;
    dummyBadge: string;
    sizeLabel: string;
    buyButton: string;
    preOrderButton: string;
    dummyBuyNotice: string;
    dummyPreOrderNotice: string;
    decantCount: string;
    emptyResult: string;
    emptyResultTitle: string;
    emptyResultCta: string;
    clearLabel: string;
    // Fase N9 (B2 + E1 + P4): segmen ukuran + keranjang decant.
    addToCart: string;
    cartButton: string;
    cartButtonAria: string;
    cartCountAria: string;
    quantitySheetTitle: string;
    quantitySheetSubtitle: string;
    quantityLabel: string;
    removeFromCart: string;
    doneButton: string;
    inCartLabel: string;
  };
  // Fase N9 (P4): layar Keranjang decant — pernyataan niat, tanpa harga.
  decantCartView: {
    title: string;
    subtitle: string;
    backLabel: string;
    backToTryItFirst: string;
    emptyTitle: string;
    emptyBody: string;
    exploreTryItFirst: string;
    priceNote: string;
    intentNote: string;
    sizeLabel: string;
    quantityLabel: string;
    removeLabel: string;
  };
  // Fase N12 (gerbang S3): layar Bag — belanja full-size.
  bagView: {
    title: string;
    subtitle: string;
    backLabel: string;
    backToCatalog: string;
    emptyTitle: string;
    emptyBody: string;
    exploreCatalog: string;
    sizeLabel: string;
    quantityLabel: string;
    removeLabel: string;
    promoTitle: string;
    promoPlaceholder: string;
    promoApply: string;
    promoApplied: string;
    promoNotFound: string;
    promoRemove: string;
    deliveryTitle: string;
    deliveryNotSet: string;
    deliveryEstimate: string;
    subtotalLabel: string;
    deliveryLabel: string;
    deliveryPending: string;
    taxIncludedLabel: string;
    taxIncludedNote: string;
    totalLabel: string;
    totalPendingNote: string;
    checkoutButton: string;
    doneButton: string;
  };
  // Fase N12 (gerbang S3): checkout + layar sukses.
  checkoutView: {
    title: string;
    backToBag: string;
    signInRequired: string;
    signInRequiredBody: string;
    signInButton: string;
    addressTitle: string;
    recipientName: string;
    recipientNamePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    address: string;
    addressPlaceholder: string;
    city: string;
    cityPlaceholder: string;
    postalCode: string;
    postalCodePlaceholder: string;
    courierTitle: string;
    courierJne: string;
    courierJnt: string;
    methodTitle: string;
    methodStandard: string;
    methodExpress: string;
    estimateLabel: string;
    paymentTitle: string;
    paymentMethodsNote: string;
    paymentNotActive: string;
    paymentNotActiveBody: string;
    shippingNotActive: string;
    shippingNotActiveBody: string;
    promoTitle: string;
    promoPlaceholder: string;
    promoApply: string;
    promoApplied: string;
    promoNotFound: string;
    summaryTitle: string;
    subtotalLabel: string;
    discountLabel: string;
    deliveryLabel: string;
    deliveryPending: string;
    taxIncludedLabel: string;
    totalLabel: string;
    billingTitle: string;
    billingSameAsShipping: string;
    submitButton: string;
    submitting: string;
    paymentPending: string;
    paymentFailed: string;
    paymentClosed: string;
    orderFailed: string;
    successTitle: string;
    successBody: string;
    orderNumberLabel: string;
    confirmationEmailNote: string;
    viewOrders: string;
    saveReceipt: string;
    returnPolicyNote: string;
    fieldRequired: string;
  };
  // Fase N13 (P11): berbagi cerita opt-in — sheet + kartu Jurnal.
  shareStory: {
    shareButton: string;
    sharedBadge: string;
    copyLink: string;
    linkCopied: string;
    linkCopyFailed: string;
    stopSharing: string;
    stopSharingTitle: string;
    stopSharingBody: string;
    stopSharingConfirm: string;
    cancel: string;
    shared: string;
    shareFailed: string;
    stopShared: string;
    stopFailed: string;
    sheetTitle: string;
    sheetIntro: string;
    sheetShowsLabel: string;
    sheetNameShown: string;
    sheetNameHidden: string;
    sheetJournalNote: string;
    shareAction: string;
    sharing: string;
  };
  // Fase N13 (P11): halaman publik /s/<token>.
  sharedStoryView: {
    kicker: string;
    byAnonymous: string;
    byAuthor: string;
    honestyNote: string;
    reportButton: string;
    reportConfirmTitle: string;
    reportConfirmBody: string;
    reportConfirm: string;
    reportReceived: string;
    reportFailed: string;
    backHome: string;
    notFoundTitle: string;
    notFoundBody: string;
    revokedTitle: string;
    revokedBody: string;
    loadErrorTitle: string;
    loadErrorBody: string;
    loading: string;
  };
  finderQuiz: {
    steps: FinderQuizStep[];
  };
  diaryOptions: {
    moods: LabeledOption[];
    occasions: LabeledOption[];
    weathers: LabeledOption[];
    sprayCounts: Array<{ count: number; label: string }>;
  };
  logWearOptions: {
    occasions: LabeledOption[];
    moods: LabeledOption[];
    weathers: LabeledOption[];
  };
  reviewOptions: {
    longevityBands: LabeledOption[];
    sillage: DescribedOption[];
    repurchase: LabeledOption[];
  };
}

export const translations: Record<Locale, Translations> = {
  id: {
    appName: 'SENSTORIA',
    tagline: 'Perpustakaan Aroma Pribadi & Pencari Selera',
    sampleDataBadge: 'Data contoh',
    sampleDataNotice: 'Data contoh untuk evaluasi awal, sedang dalam verifikasi kurasi',
    nav: {
      home: 'Beranda',
      library: 'Pustaka',
      catalog: 'Katalog',
      discover: 'Temukan',
      tryItFirst: 'Coba Dulu',
      profile: 'Profil',
      bag: 'Bag',
      scentFinder: 'Temukan',
      compare: 'Bandingkan',
      signIn: 'Masuk Akun',
      signOut: 'Keluar',
      register: 'Daftar',
      admin: 'Admin'
    },
    home: {
      heroKicker: 'Perpustakaan Aroma Pribadi',
      heroTitle: 'Menemukan parfum yang sungguh cocok dengan seleramu.',
      heroSubtitle: 'Catat koleksimu, kenali DNA aroma tubuhmu, dan temukan rekomendasi objektif tanpa klaim berlebihan dan bebas risiko zonk.',
      startFinder: 'Ikuti Scent Finder',
      openLibrary: 'Buka Lemari Koleksi',
      quickLog: 'Catat Semprot',
      addFirstBottle: 'Tambah botol pertamamu',
      openLibraryButton: 'Buka Lemari',
      quickAdd: 'Tambah Botol',
      quickFinder: 'Scent Finder',
      quickCatalog: 'Katalog',
      glanceTitle: 'Kilas Koleksi',
      glanceTruth: 'Satu Sumber Kebenaran',
      whatsNewTitle: 'Yang Baru',
      todayTitle: 'Hari Ini',
      todayStatusNotLogged: 'Belum dicatat hari ini',
      todayStatusLogged: 'Sudah dicatat hari ini',
      todayExample: 'CONTOH',
      curatorTitle: 'Pilihan Kurator',
      curatorEmpty: 'Belum ada pilihan kurator. Dapatkan rekomendasi aroma sesuai seleramu.',
      whatsNewCount: 'Menampilkan {0} dari {1} parfum',
      currentlyWearingLabel: 'Currently Wearing',
      wishlistLabel: 'Wishlist',
      wearsLabel: 'Total Semprot',
      scentDnaTitle: 'Dominasi Scent DNA',
      scentDnaCalculated: 'Dihitung deterministik dari botol yang kamu miliki',
      logTodayTitle: 'Catat Pemakaian Hari Ini',
      logTodaySubtitle: '1-tap untuk mencatat pemakaian. Volume sisa botol akan otomatis berkurang 0.5 ml, dengan undo 8 detik.',
      bottlesInRotation: 'botol aktif di rotasi',
      logWearAction: 'Semprot Hari Ini (+1)',
      repurchaseAction: 'Beli Ulang di Shopee',
      lowBottleAlert: 'Hampir Habis',
      remainingText: 'tersisa',
      lowBottleBannerSingle: '{name} hampir habis ({pct}% tersisa)',
      lowBottleBannerGrouped: '{count} botol hampir habis',
      buyAgain: 'Beli lagi',
      markAsFinished: 'Tandai Habis'
    },
    emptyStates: {
      libraryWearingTitle: 'Rak Sedang Dipakai Kosong',
      libraryWearingBody: 'Botol yang sedang kamu pakai tinggal di sini — sisa isinya tercatat, dan kamu diingatkan saat hampir habis.',
      libraryWearingCta: 'Cari Parfum',
      libraryWishlistCta: 'Jelajahi Katalog',
      libraryFavoritesTitle: 'Belum Ada Favorit',
      libraryFavoritesBody: 'Tandai botol yang kamu sukai dengan hati, supaya yang paling kamu cinta gampang ditemukan lagi.',
      libraryFavoritesCta: 'Lihat Koleksi',
      libraryMemoriesTitle: 'Belum Ada Botol Habis',
      libraryMemoriesBody: 'Setiap botol yang habis tersimpan di sini sebagai arsip — lengkap dengan berapa kali kamu memakainya.',
      libraryMemoriesCta: 'Jelajahi Katalog',
      libraryDnaProgress: '{0} dari 3 parfum',
      diaryTitle: 'Buku Harian Belum Ada Catatan',
      diaryBody: 'Catat semprotan harian atau tulis cerita aromamu. Keduanya membentuk perjalanan wewangianmu.',
      diaryCtaLog: 'Catat Semprotan',
      diaryCtaStory: 'Tulis Cerita Aroma',
      compareTitle: 'Pilih Parfum untuk Dibandingkan',
      compareBody: 'Pilih hingga 3 parfum untuk dibandingkan.',
      compareCta: 'Cari Parfum'
    },
    diary: {
      title: 'Buku Harian Aroma & Memori',
      kicker: 'Scent Diary & Stories',
      subtitle: 'Catat kebiasaan semprot harianmu, abadikan kenangan yang terikat dengan aroma, dan tulis ulasan multi-kriteria jujur.',
      tabWearLogs: 'Log Pemakaian',
      tabScentStories: 'Cerita Aroma & Memori',
      tabReviews: 'Ulasan Komunitas',
      statsWears: 'Total Semprot Tercatat',
      statsCompliments: 'Pujian Diterima',
      statsStreak: 'Hari Beruntun',
      statsStories: 'Cerita Tersimpan',
      quickLogTitle: 'Catat Pemakaian Hari Ini',
      selectBottle: 'Pilih Botol Dipakai',
      spraysLabel: 'Intensitas Semprotan',
      moodLabel: 'Suasana Hati (Mood)',
      occasionLabel: 'Konteks / Acara',
      weatherLabel: 'Kondisi Cuaca / Ruangan',
      complimentCheckbox: 'Mendapat pujian / compliment hari ini (+1)',
      quickLogAction: 'Simpan ke Buku Harian (-0.5ml)',
      emptyWears: 'Belum ada catatan semprot. Mulai catat pemakaian dari lemari atau form di atas.',
      newStoryButton: 'Tulis Cerita Baru',
      draftAutoSaved: 'Draft tersimpan otomatis di perangkatmu',
      storyTitlePlaceholder: 'Contoh: Hujan Sore di Kemang & Aroma Hutan Basah',
      storyBodyPlaceholder: 'Ceritakan momen yang terikat dengan aroma ini, tempat kamu memakainya, atau orang yang mengingat aromamu...',
      publishStoryAction: 'Publikasikan Cerita',
      saveDraftAction: 'Simpan Sebagai Draft',
      writeReviewButton: 'Tulis Ulasan Parfum',
      filterByPerfume: 'Filter berdasarkan parfum'
    },
    library: {
      title: 'Koleksi & Arsip Parfum',
      kicker: 'Digital Shelf',
      valueLabel: 'Estimasi nilai koleksi',
      tabCurrentlyWearing: 'Currently Wearing',
      tabWishlist: 'Wishlist',
      tabFavorite: 'Favorite',
      tabMemories: 'Scent Archive',
      emptyCurrentlyWearing: 'Rakmu masih kosong. Tambahkan parfum yang sedang kamu pakai sekarang.',
      emptyWishlist: 'Belum ada parfum di Wishlist. Tandai parfum yang ingin kamu miliki.',
      emptyFavorite: 'Belum ada parfum favorit yang ditandai.',
      emptyMemories: 'Botol yang sudah habis tersimpan di sini sebagai kenangan beraroma.',
      addBottle: 'Tambah Botol Baru',
      searchCatalog: 'Cari di database katalog...',
      addCustomManual: 'Tambah parfum manual (privat)',
      logWear: 'Catat Semprot',
      viewSpecs: 'Detail Specs'
    },
    product: {
      brandClaimsTitle: 'Klaim Brand',
      wearersVsClaims: 'Ulasan Pemakai Nyata vs Klaim Brand',
      notesPyramid: 'Piramida Aroma (Notes)',
      topNotes: 'Top Notes',
      heartNotes: 'Heart Notes',
      baseNotes: 'Base Notes',
      longevity: 'Daya Tahan',
      sillage: 'Sillage / Proyeksi',
      climate: 'Kesesuaian Cuaca',
      referencePrice: 'Harga Referensi',
      buyOfficialShopee: 'Beli di Shopee Mall',
      buyOfficialTokopedia: 'Beli di Tokopedia',
      affiliateDisclosure: 'Kami dapat memperoleh komisi jika kamu membeli melalui tautan di atas. Komisi tidak pernah memengaruhi Match Score atau peringkat rekomendasi kami.',
      hampirHabis: 'Hampir habis'
    },
    finder: {
      stepOf: 'Pertanyaan {current} dari {total}',
      climateQuestion: 'Di lingkungan atau cuaca seperti apa parfum ini akan paling sering kamu kenakan?',
      climateExplanation: 'Iklim tropis dan kelembapan Indonesia sangat memengaruhi kecepatan penguapan aroma.',
      back: 'Kembali',
      skip: 'Lewati',
      continue: 'Lanjutkan',
      notSure: 'Tidak yakin / Fleksibel',
      matchScore: 'Match Score',
      whyItFits: 'Kenapa cocok',
      possibleMismatch: 'Kemungkinan kurang cocok'
    },
    compare: {
      title: 'Bandingkan Karakter & Ketahanan',
      subtitle: 'Analisis sisi-ke-sisi maksimal 3 parfum',
      slotsFilled: '{count} dari 3 slot terisi',
      attribute: 'Parameter',
      originTier: 'Asal & Tier',
      concentration: 'Konsentrasi',
      family: 'Keluarga Aroma',
      matchScore: 'Match Score',
      skinLongevity: 'Daya Tahan di Kulit',
      estimatedPrice: 'Harga Estimasi',
      buyAction: 'Aksi Belanja'
    },
    toast: {
      loggedWear: 'Tercatat hari ini',
      undo: 'Urungkan (Undo)',
      saved: 'Tersimpan dengan aman'
    },
    install: {
      title: 'Pasang Senstoria di HP kamu',
      body: 'Buka seperti aplikasi — tanpa bilah browser, langsung ke pustakamu.',
      installButton: 'Pasang aplikasi',
      later: 'Nanti',
      iosTitle: 'Tambah Senstoria ke Layar Utama',
      iosBody: 'Ketuk Bagikan, lalu pilih "Tambah ke Layar Utama".',
      closeLabel: 'Tutup ajakan instalasi'
    },
    footer: {
      about: 'Tentang Senstoria',
      privacy: 'Kebijakan Privasi',
      terms: 'Syarat Penggunaan',
      affiliateDisclosure: 'Keterbukaan Afiliasi',
      contact: 'Hubungi Kami',
      integrityStatement: 'Senstoria adalah platform katalog aroma independen. Penilaian Match Score dihitung secara objektif berdasarkan preferensi dan profil aroma. Kami tidak pernah menerima bayaran untuk mengubah skor atau peringkat parfum.'
    },
  
    common: {
      loading: 'Memuat…',
      priceCheckedOn: 'Harga resmi dicek {0}',
      coldStartBanner: 'Jawab kuis Finder untuk melihat % kecocokan parfum ini dengan seleramu.',
      matchPercent: '{0}% cocok',
      finderButton: 'Temukan',
      finderButtonAria: 'Buka kuis Finder',
      closeDialog: 'Tutup dialog',
    },
    app: {
      gagalMemuatDatamuDariServerPeriksaKo: "Gagal memuat datamu dari server. Periksa koneksi lalu muat ulang halaman.",
      gagalMenyimpanPerubahanCobaLagi: "Gagal menyimpan perubahan. Periksa koneksi lalu coba lagi.",
      cobaLagi: "Coba lagi",
      hapusBotolJudul: "Hapus botol dari lemari?",
      hapusBotolIsi: "Botol akan disembunyikan dari lemari. Kamu bisa mengurungkannya dalam 8 detik.",
      hapusBotolIsiNama: "Botol “{0}” akan disembunyikan dari lemari. Kamu bisa mengurungkannya dalam 8 detik.",
      hapusBotolYa: "Ya, hapus",
      hapusBotolBatal: "Batal",
      skipToContent: 'Lewati ke konten utama',
      n0Tersisa: "{0}% tersisa",
      dibatalkan0Tersisa: "Dibatalkan. {0}% tersisa",
      tambahRincian: "Tambah Rincian",
      botolDitandaiSelesaiDanDipindahkanKe: "Botol ditandai selesai dan dipindahkan ke Memories.",
      catatanSemprotDihapus: "Catatan semprot dihapus",
      ceritaAromaBerhasilDipublikasikanKeLi: "Cerita aroma berhasil dipublikasikan ke linimasa!",
      draftCeritaTersimpan: "Draft cerita tersimpan",
      ceritaBerhasilDihapus: "Cerita berhasil dihapus",
      ulasanDiterimaMenungguModerasi: "Ulasan multi-kriteriamu diterima dan menunggu moderasi. Ulasan baru tampil publik setelah disetujui.",
      parfumDihapusDariKomparasi: "Parfum dihapus dari komparasi",
      maksimal3ParfumDapatDibandingkanSecar: "Maksimal 3 parfum dapat dibandingkan secara bersamaan. Hapus salah satu terlebih dahulu.",
      dihapusDariWishlist: "Dihapus dari Wishlist",
      ditambahkanKeWishlist: "Ditambahkan ke Wishlist",
      pesananSampel0BerhasilDibuatSimulasi: "Pesanan sampel #{0} berhasil dibuat (Simulasi)!",
      parfum0BerhasilDitambahkanKeKatalog: "Parfum \"{0}\" berhasil ditambahkan ke katalog!",
      parfum0BerhasilDiperbarui: "Parfum \"{0}\" berhasil diperbarui!",
      parfumBerhasilDihapusDariKatalog: "Parfum berhasil dihapus dari katalog",
      ulasanDisetujuiDanKiniTampilPublik: "Ulasan disetujui dan kini tampil publik!",
      ulasanDitangguhkan: "Ulasan ditangguhkan",
      ulasanDihapus: "Ulasan dihapus",
      botolBaruBerhasilDisimpanKeLemarimu: "Botol baru berhasil disimpan ke lemarimu",
      botolBerhasilDiperbarui: "Botol berhasil diperbarui",
      botolDihapusDariLemari: "Botol dihapus dari lemari",
      masukkanEmailKamu: "Masukkan email kamu",
      berhasilMasukAkun: "Berhasil masuk akun",
      akunDibuatPeriksaEmailUntukLinkVerif: "Akun dibuat. Periksa email untuk link verifikasi sebelum masuk.",
      masukkanEmailKamuDuluLaluTekanLupaK: "Masukkan email kamu dulu, lalu tekan Lupa kata sandi.",
      linkAturUlangKataSandiTelahDikirimK: "Link atur ulang kata sandi telah dikirim ke emailmu.",
      textFffef2Underline: "text-paper underline",
      english: "English",
      id: "ID",
      idEn: "ID | EN",
      modeDemoKamuSedangMelihatDataContoh: "Mode Demo: kamu sedang melihat data contoh berlabel. Data ini bukan koleksimu.",
      keluarDariDemo: "Keluar dari Demo",
      kamuBelumMasukKoleksimuMasihKosongBu: "Kamu belum masuk. Koleksimu masih kosong — buat akun agar koleksimu tersimpan di semua perangkat.",
      lihatContohDenganDataDemo: "Lihat contoh dengan data demo",
      daftarAkun: "Daftar Akun",
      backendBelumTerhubungMasukDanDaftarA: "Backend belum terhubung. Masuk dan daftar akun belum dapat dipakai.",
      mulaiScentFinder: "Mulai Scent Finder",
      jelajahi0KatalogParfum: "Jelajahi {0} Katalog Parfum",
      bukaPustakaSaya: "Buka Pustaka Saya",
      idId: "id-ID",
      memoriAromaPadaHariIni: "MEMORI AROMA · PADA HARI INI",
      bacaDiBukuHarian: "Baca di Buku Harian →",
      rotasiHarian: "Rotasi harian",
      mulaiPerjalananOlfaktif: "Mulai perjalanan olfaktif",
      n3LangkahMemulaiSenstoria: "3 Langkah Memulai Senstoria",
      bangunLemariAromaPersonalDanTemukanW: "Bangun lemari aroma personal dan temukan wewangian khas yang sesungguhnya.",
      n1TemukanSignatureScentLewatScentFind: "1. Temukan Signature Scent lewat Scent Finder",
      ketahuiProfilPiramidaAromaDanPreferen: "Ketahui profil piramida aroma dan preferensi unikmu",
      mulaiScentFinder2: "Mulai Scent Finder",
      n2TambahkanBotolPertamaKeLemari: "2. Tambahkan Botol Pertama ke Lemari",
      koleksiDariKatalogKurasiAtauBotolCus: "Koleksi dari katalog kurasi atau botol custom pribadimu",
      bukaPustaka: "Buka Pustaka",
      n3CatatSemprotanPertamamuDiBukuHarian: "3. Catat Semprotan Pertamamu di Buku Harian",
      simpanSuasanaHatiCuacaDanKenanganAro: "Simpan suasana hati, cuaca, dan kenangan aroma",
      bukaBukuHarian: "Buka Buku Harian",
      rincianSemprotSuasanaCuaca: "+ Rincian Semprot (Suasana/Cuaca)",
      halamanIniHanyaUntukAdmin: "Halaman ini hanya untuk admin.",
      kamuTidakMemilikiAksesAdminKembaliKe: "Kamu tidak memiliki akses admin. Kembali ke beranda untuk melanjutkan.",
      kembaliKeBeranda: "Kembali ke Beranda",
      ruangKomparasiDikosongkan: "Ruang komparasi dikosongkan",
      rincian: "Rincian",
      lupaKataSandi: "Lupa kata sandi?",
      seluruhDataPribadiAndaTelahDimusnahka: "Seluruh data pribadi Anda telah dimusnahkan secara permanen.",
          addedToCompare: "{0} ditambahkan ke ruang komparasi ({1}/3)",
      addedToLibrary: "{0} berhasil ditambahkan ke Lemari",
      unnamedPerfume: "Parfum",
      dataRightsTitle: 'Pusat Hak Data & Ekspor (UU No. 27/2022)',
      homeAria: 'Senstoria - Ke Beranda',
      languageSwitchTitle: 'Ganti Bahasa',
      signOutTitle: 'Keluar ({0})',
      signOutAria: 'Keluar akun {0}',
      logWearAria: 'Catat pemakaian parfum hari ini',
      mainNavAria: 'Navigasi Utama Aplikasi',
      unknownPerfume: 'Parfum',
      defaultMemberName: 'Anggota Senstoria',
      storyFallbackTitle: 'Aroma',
      switchLanguageAria: 'Ubah bahasa ke {0}',
      adminPanel: 'Admin Panel',
      dataRightsButton: 'Hak Data (UU PDP)',
      documentTitle: 'Senstoria — Pustaka & Penjelajahan Parfum Personal',
},
    authErrors: {
      backend_not_configured: 'Backend belum terhubung. Akun belum dapat dibuat atau dipakai — hubungi pengelola.',
      email_in_use: 'Email ini sudah terdaftar. Coba masuk, atau atur ulang kata sandi bila lupa.',
      weak_password: 'Kata sandi minimal 6 karakter.',
      invalid_email: 'Format email tidak valid.',
      invalid_credential: 'Email atau kata sandi salah.',
      too_many_requests: 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.',
      unverified: 'Email belum diverifikasi. Periksa kotak masukmu untuk link verifikasi — periksa juga folder spam. Belum menerima linknya? Minta kirim ulang di bawah.',
      terms_required: 'Syarat & Kebijakan Privasi harus disetujui.',
      generic: 'Terjadi kesalahan. Coba lagi sebentar lagi.',
      popup_closed: 'Jendela sign-in ditutup sebelum selesai. Coba lagi.',
      popup_blocked: 'Browser memblokir jendela sign-in. Izinkan pop-up untuk situs ini lalu coba lagi.',
      provider_not_enabled: 'Sign-in dengan provider ini belum diaktifkan di Firebase. Hubungi pengelola untuk mengaktifkannya.',
      account_exists_different: 'Email ini sudah terdaftar dengan metode masuk lain. Masuk dengan metode itu dulu.',
    },
    admin: {
      exitShop: '← Keluar ke Toko / Home',
      tabAnalytics: '📊 Analitik & Funnel',
      tabCatalog: '📦 Katalog Parfum ({0})',
      tabReviews: '⭐ Moderasi Ulasan ({0} Pending)',
      tabFlags: '🚩 Feature Flags',
      funnelTitle: 'Funnel Drop-off Kuis Scent Finder (FIND-01)',
      funnelSubtitle: 'Tingkat penyelesaian 7 pertanyaan kuis personalisasi wewangian',
      conversionRate: 'Tingkat Konversi Hasil: {0}%',
      funnelQ1: 'Q1 Keluarga Aroma',
      funnelQ3: 'Q3 Sillage',
      funnelQ5: 'Q5 Asal Brand',
      funnelQ7: 'Q7 Pantangan',
      funnelResult: 'Hasil Rekomendasi 6D',
      funnelStepCount: '{0} pengguna ({1}%)',
      chart1Kicker: 'Metrik Aktivitas Komunitas',
      chart1Title: 'Statistik Penggunaan Parfum Bulanan',
      chart1Subtitle: 'Volume rotasi semprotan (Wears logged) dan pengguna aktif bulanan',
      tooltipSprays: 'Semprotan Dicatat',
      seriesSprays: 'Total Semprotan (Wears)',
      seriesUsers: 'Pengguna Aktif',
      chart2Kicker: 'Pertumbuhan Platform & Ekosistem',
      chart2Subtitle: 'Pertumbuhan botol tersimpan di lemari vs permintaan decant sampel',
      seriesBottles: 'Botol Tersimpan',
      clicksTitle: 'Log Klik Afiliasi Shopee / Tokopedia (AFF-02)',
      clicksSubtitle: 'Alur 302 redirect dengan header X-Robots-Tag noindex dan pencatatan parameter tracking',
      refresh: 'Segarkan',
      clicksEmpty: 'Belum ada klik afiliasi tercatat. Klik tombol beli Shopee/Tokopedia di katalog untuk menguji.',
      dataBelumCukup: 'Belum cukup data nyata untuk menampilkan bagian ini. Bagian ini hanya menampilkan angka dari data yang benar-benar tercatat.',
      clicksFromServer: 'Dari log /go yang tercatat di server.',
      thPerfume: 'Parfum',
      thTime: 'Waktu',
      catalogTitle: 'Manajemen Katalog Wewangian',
      catalogSubtitle: 'Kelola kurasi parfum, spesifikasi notes piramida, dan referensi harga resmi.',
      catalogSearch: 'Cari nama, brand, family...',
      editPerfumeTitle: 'Edit data parfum',
      deletePerfumeTitle: 'Hapus dari katalog',
      reviewsTitle: 'Antrean Moderasi Ulasan Komunitas',
      reviewsSubtitle: 'Tinjau ulasan masuk untuk mencegah spam atau kata-kata ofensif sebelum tampil publik di halaman detail katalog.',
      filterPending: 'Menunggu Persetujuan',
      filterAll: 'Semua Ulasan',
      reviewApproved: 'Disetujui',
      reviewPendingBadge: 'Menunggu Moderasi',
      reviewsEmpty: 'Tidak ada ulasan dalam antrean ini. Semua ulasan telah diproses.',
      reviewBy: 'Oleh:',
      reviewLongevity: 'Ketahanan:',
      approve: 'Setujui',
      suspend: 'Tangguhkan',
      deletePermanentTitle: 'Hapus permanen',
      // Fase N10 (W-20): konfirmasi sebelum hapus di Admin.
      confirmDeleteTitle: 'Hapus {0}?',
      confirmDeleteBodyPerfume: 'Parfum “{0}” akan dihapus dari katalog. Tindakan ini tidak bisa diurungkan.',
      confirmDeleteBodyReview: 'Ulasan ini akan dihapus permanen. Tindakan ini tidak bisa diurungkan.',
      confirmDeleteButton: 'Hapus',
      confirmDeleteCancel: 'Batal',
      confirmDeleteReviewLabel: 'ulasan',
      cancelButton: 'Batal',
      exportCsv: 'Ekspor CSV',
      flagsTitle: 'Pengaturan Feature Flags (ADM-10)',
      flagsSubtitle: 'Kendali fungsionalitas aplikasi secara dinamis tanpa proses deploy ulang.',
      flagsReadOnlyNote: 'Nilai di bawah ini adalah konfigurasi kode (bukan sakelar): perubahan memerlukan deploy baru.',
      formEditTitle: 'Edit Parfum: {0}',
      formAddTitle: 'Tambah Parfum Baru',
      formName: 'Nama Parfum:',
      formNameExample: 'Contoh: Solitude',
      formBrand: 'Brand:',
      formBrandExample: 'Contoh: Oullu',
      formFamily: 'Keluarga Aroma:',
      formErrorNameRequired: 'Nama parfum wajib diisi.',
      formErrorBrandRequired: 'Brand wajib diisi.',
      formErrorSourceUrlRequired: 'URL sumber resmi wajib diisi.',
      formErrorSummary: 'Lengkapi field wajib berikut sebelum menyimpan:',
      formSourceUrlLabel: 'URL sumber resmi',
      formOrigin: 'Asal Brand:',
      formOriginLocal: 'Lokal Indonesia',
      formOriginIntl: 'Internasional',
      formPrice: 'Harga Resmi (Rp):',
      formSize: 'Ukuran Botol (ml):',
      formNotes: 'Piramida Notes:',
      formSave: 'Simpan Perubahan',
      formAdd: 'Tambah ke Katalog',
      headerTitle: 'Pusat Kendali & Analitik Senstoria',
      thClickId: 'Click ID',
      thSource: 'Source Placement',
      thPerfumeBrand: 'Parfum & Brand',
      thOfficialPrice: 'Harga Resmi',
      thHeatFit: 'Heat Fit',
      crudKicker: 'KATALOG CRUD',
      formNotesTopExample: 'Top Notes (Bergamot, Pink Pepper)',
      formNotesHeartExample: 'Heart Notes (Cardamom, Rose)',
      formNotesBaseExample: 'Base Notes (Cedarwood, Vetiver)',
      headerSubtitle: 'Monitor konversi klik afiliasi Shopee/Tokopedia, funnel kuis Scent Finder, antrean moderasi ulasan komunitas, manajemen katalog, serta pengaturan feature flags.',
      tabOrders: 'Pesanan ({0})',
      ordersTitle: 'Pesanan',
      ordersSubtitle: 'Kelola pesanan full-size: majukan status mengikuti alur Baru → Dibayar → Dikirim → Selesai / Batal.',
      ordersEmpty: 'Belum ada pesanan.',
      ordersLoading: 'Memuat pesanan…',
      ordersLoadError: 'Pesanan gagal dimuat. Coba lagi.',
      tabShared: 'Cerita Dibagikan ({0})',
      sharedTitle: 'Cerita yang dibagikan',
      sharedSubtitle: 'Tautan berbagi yang dibuat pemilik cerita. Admin bisa mencabut tautan apa pun; laporan dari halaman publik tercatat di sini.',
      sharedEmpty: 'Belum ada cerita yang dibagikan.',
      sharedLoading: 'Memuat cerita yang dibagikan…',
      sharedLoadError: 'Cerita yang dibagikan gagal dimuat. Coba lagi.',
      thStory: 'Cerita',
      thAuthor: 'Pemilik',
      thSharedStatus: 'Status',
      thReports: 'Laporan',
      thSharedDate: 'Tanggal',
      sharedActive: 'Aktif',
      sharedRevoked: 'Dicabut',
      revokeSharedButton: 'Cabut tautan',
      sharedRevokedToast: 'Tautan dicabut.',
      sharedRevokeFailed: 'Gagal mencabut tautan. Coba lagi.',
      thOrder: 'Pesanan',
      thBuyer: 'Pembeli',
      thItems: 'Item',
      thTotal: 'Total',
      thOrderStatus: 'Status',
      thDate: 'Tanggal',
      advanceButton: 'Ubah ke {0}',
      cancelOrderButton: 'Batalkan',
      trackingPlaceholder: 'No. resi',
      trackingSaved: 'No. resi disimpan.',
      navDashboard: 'Dashboard',
      navCatalog: 'Katalog',
      navBrands: 'Brands',
      navProducts: 'Produk',
      navReviews: 'Moderasi Ulasan',
      navOrders: 'Pesanan',
      navShared: 'Cerita Dibagikan',
      navFlags: 'Feature Flags',
      navMenuOpen: 'Buka menu',
      navMenuClose: 'Tutup menu',
      sidebarRole: 'Super Admin',
      productsComingSoon: 'Bagian Produk sedang dibangun — daftar decant Try It First akan tampil di sini.',
      productsTitle: 'Produk Decant (Try It First)',
      productsSubtitle: 'Produk decant yang dijual Senstoria sendiri. Saat ini hanya Coming Soon.',
      productsDummyNotice: 'Data dummy / pratinjau — bukan stok, harga, atau penawaran nyata. Daftar ini hanya untuk melihat tampilan produk decant; produk decant asli masih berstatus Coming Soon.',
      productsRealStatus: 'Coming Soon',
      productsEmpty: 'Belum ada produk decant pratinjau.',
      productsThProduct: 'Produk',
      productsThSize: 'Ukuran',
      productsThStatus: 'Status',
      productsThPreview: 'Status pratinjau (dummy)',
      // Admin Surge full (work/admin-surge-full).
      navSettings: 'Pengaturan',
      navSystem: 'System',
      storeSwitcherCurrent: 'Toko saat ini',
      sidebarSearch: 'Cari menu…',
      sidebarSearchNoResult: 'Tidak ada menu yang cocok.',
      collapseSidebar: 'Ciutkan sidebar',
      expandSidebar: 'Bentangkan sidebar',
      headerStore: 'Toko',
      headerAttention: 'Perhatian',
      headerAllGood: 'Semua baik',
      headerSearchButton: 'Cari…',
      headerNotifications: 'Notifikasi',
      notificationsEmpty: 'Belum ada notifikasi.',
      paletteTitle: 'Cari di panel admin',
      palettePlaceholder: 'Cari halaman atau parfum…',
      palettePages: 'Halaman',
      palettePerfumes: 'Parfum',
      paletteHint: '↑↓ untuk navigasi, Enter untuk memilih, Esc untuk menutup',
      paletteEmpty: 'Tidak ada hasil untuk “{0}”.',
      catalogSubAll: 'Semua parfum',
      catalogSubPublished: 'Published',
      catalogSubDraft: 'Draft',
      productsSubAll: 'Semua decant',
      productsSub5: 'Decant 5 ml',
      productsSub10: 'Decant 10 ml',
      dashWelcome: 'Selamat datang di Senstoria',
      dashWelcomeSub: 'Ringkasan toko dan katalog — semua angka dari data yang benar-benar tercatat.',
      dashRangeLabel: 'Rentang tanggal',
      dashRange7: '7 hari terakhir',
      dashRange30: '30 hari terakhir',
      dashRange90: '90 hari terakhir',
      dashRangeAll: 'Semua waktu',
      dashExport: 'Ekspor',
      dashNewProduct: 'Produk baru',
      dashVsPrevious: 'Vs periode sebelumnya: {0}',
      dashTrendNew: 'baru',
      dashTrendNoData: 'belum ada data periode sebelumnya',
      statOrders: 'Pesanan',
      statOrdersSub: '{0} selesai',
      chartVelocityTitle: 'Inventory velocity',
      chartVelocitySubtitle: 'Parfum published per family',
      chartTopCategories: 'Top categories',
      chartTopCategoriesSub: 'Berdasarkan jumlah parfum published',
      chartViewAll: 'Lihat semua',
      stocksTitle: 'Inventory stocks',
      stocksSubtitle: 'Di semua status katalog',
      stocksAll: 'Semua ({0})',
      stocksPublished: 'Published ({0})',
      stocksDraft: 'Draft ({0})',
      stocksReview: 'Review ({0})',
      paginationRowsPerPage: 'Baris per halaman',
      paginationOf: '{0}–{1} dari {2}',
      paginationPrev: 'Sebelumnya',
      paginationNext: 'Berikutnya',
      catalogPhotoVerified: 'Foto terverifikasi',
      catalogPhotoMissing: 'Foto belum ada',
      photoUploadDrive: 'Upload via Drive',
      photoUploadDriveNote: 'Atau unggah ke Google Drive — foto disimpan di Drive kamu dan dibagikan publik agar bisa tampil di katalog. Upload langsung ke Firebase Storage masih ditunda sampai keputusan Blaze.',
      photoUploadDriveSetupMissing: 'Upload Drive belum disiapkan — isi VITE_GOOGLE_DRIVE_CLIENT_ID di environment.',
      photoUploadDriveUploading: 'Mengunggah ke Drive…',
      photoUploadDriveSuccess: 'Foto terunggah ke Drive.',
      photoUploadDriveErrorNotImage: 'Pilih file gambar (JPG, PNG, atau WebP).',
      photoUploadDriveErrorPopupBlocked: 'Popup Google diblokir — izinkan popup untuk situs ini lalu coba lagi.',
      photoUploadDriveErrorPopupClosed: 'Jendela Google ditutup sebelum selesai.',
      photoUploadDriveErrorAccessDenied: 'Akses Drive ditolak — coba lagi dan izinkan akses saat diminta.',
      photoUploadDriveErrorUpload: 'Gagal mengunggah ke Drive — periksa koneksi lalu coba lagi.',
      photoUploadDriveErrorPermission: 'Foto terunggah, tapi gagal dibagikan publik — tautannya mungkin tidak bisa dibuka pengunjung.',
      photoUploadDriveErrorGis: 'Gagal memuat layanan login Google — periksa koneksi lalu coba lagi.',
      photoUploadDriveErrorToken: 'Gagal mendapatkan izin Drive — coba lagi.',
      photoPickDrive: 'Pilih dari Drive',
      photoPickDriveSetupMissing: 'Pilih dari Drive belum disiapkan — isi VITE_GOOGLE_DRIVE_CLIENT_ID dan VITE_GOOGLE_DRIVE_API_KEY di environment.',
      photoPickDrivePicking: 'Memilih dari Drive…',
      photoPickDriveSuccess: 'Foto dipilih dari Drive.',
      photoPickDriveErrorNoApiKey: 'API key Drive belum disiapkan — isi VITE_GOOGLE_DRIVE_API_KEY di environment.',
      photoPickDriveErrorPickerLoad: 'Gagal memuat pemilih Drive Google — periksa koneksi lalu coba lagi.',
      photoPickDriveErrorToken: 'Gagal mendapatkan izin Drive — coba lagi.',
      photoPickDriveErrorPermission: 'Foto tidak bisa dibagikan publik — tautannya mungkin tidak bisa dibuka pengunjung.',
      photoPickDriveErrorFailed: 'Gagal memilih dari Drive — coba lagi.',
      photoPickDriveCancelled: 'Pemilihan dari Drive dibatalkan.',
      productsTabAll: 'Semua ({0})',
      productsTab5: '5 ml ({0})',
      productsTab10: '10 ml ({0})',
      ordersTabAll: 'Semua ({0})',
      ordersTabBaru: 'Baru ({0})',
      ordersTabDibayar: 'Dibayar ({0})',
      ordersTabDikirim: 'Dikirim ({0})',
      ordersTabSelesai: 'Selesai ({0})',
      ordersTabBatal: 'Batal ({0})',
      settingsTitle: 'Pengaturan',
      settingsSubtitle: 'Kelola pengaturan toko dan preferensi.',
      settingsGeneralTab: 'General',
      settingsStoreName: 'Nama toko',
      settingsContactEmail: 'Email kontak',
      settingsTimezone: 'Zona waktu',
      settingsCurrency: 'Mata uang',
      settingsLanguage: 'Bahasa',
      settingsReadOnlyNote: 'Nilai di bawah ini dibaca dari konfigurasi aplikasi dan akun admin yang sedang masuk. Pengaturan belum bisa disimpan dari panel — perubahan memerlukan deploy baru.',
      // Admin Surge sections.
      navInventory: 'Inventory',
      navInventoryLedger: 'Stock ledger',
      navInventoryReorder: 'Reorder queue',
      navInventoryPurchase: 'Purchase orders',
      navCustomers: 'Customers',
      navCustomersAll: 'All customers',
      navCustomersGroups: 'Groups',
      navCategories: 'Categories',
      navPromotions: 'Promotions',
      navAnalytics: 'Analytics',
      inventoryTitle: 'Inventory',
      inventorySubtitle: 'Stok, pemesanan ulang, dan pembelian — Senstoria tidak menyimpan stok botol; decant Stage 1 hanya Coming Soon.',
      inventoryLedgerTitle: 'Stock ledger',
      inventoryLedgerBody: 'Belum ada catatan stok. Senstoria tidak menyimpan stok botol — katalog adalah daftar produk link afiliasi, dan decant masih berstatus Coming Soon.',
      inventoryReorderTitle: 'Reorder queue',
      inventoryReorderBody: 'Belum ada antrean pemesanan ulang. Tidak ada stok yang dipantau, jadi tidak ada ambang pemesanan ulang.',
      inventoryPurchaseTitle: 'Purchase orders',
      inventoryPurchaseBody: 'Belum ada purchase order. Pembelian stok tidak dilakukan di Stage 1.',
      customersTitle: 'Customers',
      customersSubtitle: 'Pengguna terdaftar Senstoria.',
      customersTabAll: 'Semua ({0})',
      customersTabGroups: 'Grup ({0})',
      customersThEmail: 'Email',
      customersThName: 'Nama',
      customersThJoined: 'Terdaftar',
      customersEmpty: 'Belum ada pengguna terdaftar yang tercatat — atau daftar belum bisa dimuat (Firestore rules belum dipublish).',
      customersGroupsTitle: 'Groups',
      customersGroupsBody: 'Belum ada grup pelanggan. Grup belum dibuat.',
      categoriesTitle: 'Categories',
      categoriesSubtitle: 'Family parfum dari katalog — dihitung dari data nyata.',
      categoriesThCategory: 'Kategori',
      categoriesThCount: 'Parfum published',
      categoriesThShare: 'Porsi',
      categoriesEmpty: 'Belum ada family pada parfum published.',
      categoriesViewCatalog: 'Lihat di Katalog',
      promotionsTitle: 'Promotions',
      promotionsSubtitle: 'Kode promo yang berlaku di checkout.',
      promotionsThCode: 'Kode',
      promotionsThDiscount: 'Diskon',
      promotionsThMin: 'Min. belanja',
      promotionsThStatus: 'Status',
      promotionsEmpty: 'Tidak ada kode promo aktif. Kode promo divalidasi saat checkout; daftar kode hanya bisa dibaca setelah aturan akses admin diaktifkan.',
      promotionsActive: 'Aktif',
      promotionsInactive: 'Nonaktif',
      promotionsNoMin: 'Tanpa minimum',
      settingsTeamTab: 'Team',
      settingsPaymentsTab: 'Payments',
      settingsNotificationsTab: 'Notifications',
      settingsBillingTab: 'Billing',
      settingsLocationsTab: 'Locations',
      settingsSuppliersTab: 'Suppliers',
      settingsTeamTitle: 'Team',
      settingsTeamBody: 'Akun admin yang bisa masuk ke panel ini.',
      settingsTeamAdmin: 'Admin',
      settingsTeamRole: 'Super Admin',
      settingsTeamNote: 'Manajemen tim (undang/hapus admin) belum disiapkan — penambahan admin dilakukan lewat Firebase Console oleh founder.',
      settingsPaymentsTitle: 'Payments',
      settingsPaymentsBody: 'Pembayaran pesanan memakai Midtrans — saat ini dimatikan.',
      settingsPaymentsNote: 'Founder menunda Midtrans (tanpa kunci, tanpa setup). Pesanan berbayar belum bisa dibuat; bag/cart hanya untuk decant.',
      settingsNotificationsTitle: 'Notifications',
      settingsNotificationsBody: 'Belum ada preferensi notifikasi yang dikonfigurasi. Bel notifikasi di header menampilkan state kosong sampai ada notifikasi.',
      settingsBillingTitle: 'Billing',
      settingsBillingBody: 'Belum ada data penagihan. Senstoria tidak menagih langganan apa pun di Stage 1.',
      settingsLocationsTitle: 'Locations',
      settingsLocationsBody: 'Senstoria hanya beroperasi online. Zona waktu Asia/Jakarta, mata uang IDR.',
      settingsSuppliersTitle: 'Suppliers',
      settingsSuppliersBody: 'Belum ada supplier yang tercatat.',
      customersLoading: 'Memuat pelanggan…',
      customersLoadError: 'Pelanggan gagal dimuat. Coba lagi.',
      promotionsLoading: 'Memuat promo…',
      promotionsLoadError: 'Promo gagal dimuat. Coba lagi.',
      formSectionGeneral: 'Product Details',
      formSectionMedia: 'Media',
      formSectionVariants: 'Variants',
      formSectionStatus: 'Status',
      formSectionOrganization: 'Organization',
      brandsTitle: 'Brands',
      brandsSubtitle: 'Daftar brand untuk dropdown Brand di form parfum. Asal brand melekat di sini, bukan di tiap parfum.',
      brandsLoading: 'Memuat brands…',
      brandsLoadError: 'Brands gagal dimuat. Coba lagi.',
      brandsEmpty: 'Belum ada brand. Tambahkan brand pertama di bawah.',
      brandsAdd: 'Tambah Brand',
      brandsThName: 'Nama',
      brandsThOrigin: 'Asal',
      brandsThActions: 'Aksi',
      brandsFormName: 'Nama brand',
      brandsFormSave: 'Simpan Brand',
      brandsFormCancel: 'Batal',
      brandsFormEdit: 'Ubah',
      brandsNameRequired: 'Nama brand wajib diisi.',
      formSectionAffiliate: 'Affiliate',
      formAffiliateShopee: 'Link Shopee',
      formAffiliateTokopedia: 'Link Tokopedia',
      formAffiliateHint: 'Link afiliasi untuk produk ini. Kosong bila belum ada.',
      formBrandEmptyNote: 'Belum ada brand — tambahkan dulu lewat menu Brands.',
      formBrandLegacyNote: 'Brand ini belum ada di daftar Brands.',
      formFamilySecondaryHint: 'Pilih family utama dulu untuk melihat subkeluarganya.',
      formVariantsAdd: 'Tambah varian',
      formVariantsRemove: 'Hapus varian',
      formVariantsMaxNote: 'Maksimal 3 varian.',
      formVariantDefault: 'Default',
      formBackToCatalog: 'Kembali ke katalog',
      filterEmpty: 'Tidak ada baris dengan filter ini.',
      statClicks: 'Total Klik Afiliasi (Counted)',
      statReviews: 'Ulasan Komunitas',
      statPendingReviews: '{0} Menunggu Moderasi',
    },
    stateViews: {
      loadingLabel: 'Memuat…',
      errorTitle: 'Ada yang tidak beres',
      errorBody: 'Konten tidak bisa dimuat. Yang sudah kamu isi tidak hilang — coba lagi dalam beberapa saat.',
      retryLabel: 'Coba lagi',
      emptyFilterTitle: 'Tidak ada yang cocok',
      emptyFilterBody: 'Tidak ada hasil yang cocok. Coba kata lain atau hapus filter.',
      emptyFilterBodyQuery: 'Tidak ada hasil untuk “{0}”. Coba kata lain atau hapus filter.',
      clearFiltersLabel: 'Hapus semua filter',
      notFoundTitle: 'Parfum tidak ditemukan',
      notFoundBody: 'Tautan ini mungkin sudah tidak berlaku, atau parfumnya sudah tidak ada di katalog.',
      backToCatalogLabel: 'Kembali ke Katalog',
      emptyHomeTitle: 'Lemari masih kosong',
      emptyHomeBody: 'Tambah botol pertamamu, atau jelajahi katalog untuk menemukan parfum yang ingin kamu coba.',
      browseCatalogLabel: 'Jelajahi Katalog',
      offlineTitle: 'Kamu sedang offline',
      offlineBody: 'Kamu masih bisa melihat halaman yang sudah dimuat. Menambah atau mengubah data butuh koneksi.',
      previewBarLabel: 'Pratinjau keadaan',
      previewBarSelectLabel: 'Pilih keadaan pratinjau',
      previewBarExit: 'Keluar dari pratinjau',
      previewStateEmpty: 'Kosong',
      previewStateEmptyFilter: 'Kosong (hasil filter)',
      previewStateLoading: 'Memuat',
      previewStateError: 'Error',
      previewStateOffline: 'Offline',
      previewStateDestructive: 'Destruktif',
    },
    legalModal: {
      closeAria: 'Tutup jendela hukum',
      kicker: 'KEPATUHAN REGULASI & HUKUM INDONESIA',
      title: 'Pusat Informasi Hukum & Privasi Senstoria',
      subtitle: 'Komitmen transparansi penuh atas perlindungan data pribadi, integritas editorial tanpa intervensi komersial, serta keterbukaan afiliasi.',
      tabDataRights: 'Pusat Hak Data & Ekspor',
      tabContact: 'Kontak DPO & Bantuan',
      contactDpoTitle: 'Petugas Pelindungan Data (DPO)',
      contactDpoName: 'Data Protection Officer Senstoria',
      contactDpoResponse: 'Respon Permintaan Data: Maksimal 3 x 24 jam kerja sesuai ketentuan UU PDP.',
      contactOfficeTitle: 'Kantor & Korespondensi',
      contactOfficeName: 'Senstoria Atelier Indonesia',
      contactOfficeAddress: 'Kawasan Senopati, Kebayoran Baru, Jakarta Selatan, DKI Jakarta 12190',
      exporting: 'Mengekspor...',
      downloadData: 'Unduh Data Pribadi (JSON)',
      exportSuccess: 'Arsip data pribadi Anda berhasil diunduh ke komputer Anda.',
      erasureTitle: 'Hak Penghapusan Akun & Pemusnahan Data (Right to Erasure - Pasal 8 UU PDP)',
      erasureBody: 'Tindakan ini akan menghapus secara permanen seluruh koleksi botol lemari Anda, catatan semprotan harian, cerita aroma, jawaban kuis Scent Finder, serta sesi login. Tindakan ini bersifat final.',
      deletionSuccess: 'Seluruh data Anda telah berhasil dimusnahkan sesuai amanat UU PDP. Halaman akan dimuat ulang...',
      deleteConfirmBefore: 'Ketik teks ',
      deleteConfirmAfter: ' di bawah ini untuk konfirmasi:',
      destroyButton: 'Musnahkan Data Permanen',
      portabilityTitle: 'Hak Portabilitas Data (Pasal 7 UU PDP)',
      portabilityBody: 'Unduh seluruh data profil, koleksi botol, catatan pemakaian, cerita aroma, ulasan, preferensi kuis, dan riwayat pesanan dalam format JSON terstruktur.',
      exportIncludesServer: 'Bila Anda masuk, ekspor mencakup data server Firestore Anda; bila tidak masuk, hanya data perangkat ini.',
      exportError: 'Ekspor gagal. Silakan coba lagi; data Anda tidak berubah.',
      deletionNeedsRelogin: 'Data server Anda telah dihapus ({count} dokumen). Karena sesi login sudah lama, akun login belum terhapus: silakan keluar, masuk kembali, lalu ulangi penghapusan untuk menghapus akun login Anda.',
      deletionError: 'Penghapusan gagal. Sebagian data mungkin masih tersisa; silakan coba lagi.',
    },
    legalPage: {
      backHome: '← Kembali ke Beranda',
      tabPrivacy: 'Kebijakan Privasi',
      tabTerms: 'Syarat & Ketentuan',
      tabAffiliate: 'Pengungkapan Afiliasi',
      tabFaq: 'FAQ',
      privacyTitle: 'Kebijakan Privasi',
      privacyIntro: 'Senstoria mematuhi UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP). Halaman ini menjelaskan data apa yang kami proses, atas dasar apa, dan hak apa yang Anda miliki.',
      privacyS1H: '1. Data yang kami kumpulkan',
      privacyS1B: 'Hanya data yang Anda berikan secara sukarela untuk layanan kurasi wewangian: akun (email), koleksi botol, catatan pemakaian (wear log), cerita aroma, ulasan, dan preferensi kuis Scent Finder. Kami tidak menjual data Anda kepada pengiklan.',
      privacyS2H: '2. Dasar hukum pemrosesan',
      privacyS2B: 'Pemrosesan dilakukan atas persetujuan eksplisit Anda (Pasal 20 ayat (2) huruf a UU PDP) saat Anda membuat akun dan mencentang persetujuan pada formulir daftar. Anda dapat menarik persetujuan kapan saja dengan menghapus akun atau menghubungi kami.',
      privacyS3H: '3. Hak subjek data',
      privacyS3B: 'Anda berhak mengakses, memperbaiki, dan meminta salinan portabel (JSON) atas data Anda melalui menu Hak Data di aplikasi, serta mengajukan penghapusan data melalui kontak DPO di bawah.',
      privacyS4H: '4. Penyimpanan dan keamanan',
      privacyS4B: 'Data akun tersimpan selama akun Anda aktif. Jurnal (wear log dan cerita aroma) bersifat privat: tidak pernah ditampilkan kepada pengguna lain. Kami tidak menampilkan data pribadi Anda di halaman publik mana pun.',
      privacyS5H: '5. Pelacakan, Retensi & Catatan Pemrosesan',
      privacyS5B: 'Senstoria tidak memakai pelacak pihak ketiga (tidak ada Google Analytics, Meta Pixel, atau sejenisnya). Satu-satunya pencatatan adalah klik afiliasi di server — tanpa identitas pengguna — dan laporan error yang telah disanitasi: alamat email, token, kata sandi, dan URL berisi rahasia tidak pernah dikirim. Data akun disimpan selama akun aktif; setelah penghapusan, dokumen Firestore pengguna dan akun login dihapus. Klik afiliasi tidak terkait pengguna sehingga tidak ada yang perlu dihapus.',
      // Fase N10 (C-05): kebijakan cookie sebagai bagian ke-6 Privasi.
      privacyS6H: '6. Cookie',
      privacyS6B: 'Senstoria tidak memakai cookie pelacak pihak ketiga (tanpa Google Analytics, Meta Pixel, atau sejenisnya). Penyimpanan di perangkatmu hanya dipakai agar aplikasi berfungsi: sesi masuk, pilihan bahasa, status onboarding, wishlist, dan keranjang decant. Menghapus data aplikasi di perangkatmu akan menghapus simpanan lokal ini.',
      termsTitle: 'Syarat & Ketentuan',
      termsIntro: 'Senstoria adalah platform kurasi wewangian independen. Skor kecocokan, piramida notes, dan indeks performa disusun dari riset komparatif tanpa sponsor komersial dari brand mana pun.',
      termsS1H: '1. Standar ulasan dan cerita',
      termsS1B: 'Setiap ulasan dan cerita harus mencerminkan pengalaman pemakaian nyata di kulit. Konten spam, promosi tersembunyi, atau ujaran kebencian dimoderasi; hanya ulasan yang disetujui yang tampil publik. Cerita aroma bersifat privat dan tidak pernah dibagikan ke pengguna lain.',
      termsS2H: '2. Skor kecocokan adalah panduan, bukan jaminan',
      termsS2B: "Finder memakai pencocokan selera deterministik atas 6 dimensi (notes & family, iklim, acara, ketahanan, ekspresi gender, anggaran) dengan kalibrasi yang dinyatakan di hasil. Skor membantu memilih, bukan menjamin kecocokan di kulit setiap orang. Field yang tidak dinyatakan brand resmi ditampilkan sebagai 'Tanpa data', bukan ditebak.",
      termsS3H: '3. Pembelian lewat marketplace',
      termsS3B: 'Senstoria tidak menjual parfum di situs ini pada Stage 1. Tombol Beli mengarahkan Anda ke toko resmi di Shopee atau Tokopedia; harga, stok, dan ketentuan pembelian mengikuti toko tersebut.',
      termsS4H: '4. Akun Anda',
      termsS4B: 'Anda bertanggung jawab atas kerahasiaan akun Anda dan atas konten yang Anda kirim. Jangan membagikan kata sandi kepada siapa pun.',
      affiliateTitle: 'Pengungkapan Afiliasi',
      affiliateIntro: 'Sebagian tautan Beli ke Shopee dan Tokopedia adalah tautan afiliasi. Halaman ini menjelaskan apa artinya — dan apa yang tidak pernah kami lakukan.',
      affiliateS1H: '1. Nol-markup',
      affiliateS1B: 'Harga yang Anda bayar di toko mitra sama dengan harga reguler toko tersebut. Senstoria tidak menaikkan harga sepeser pun.',
      affiliateS2H: '2. Cara kerja tautan',
      affiliateS2B: 'Tombol Beli mengarahkan lewat endpoint /go dengan pengalihan 302 ke halaman produk resmi, melalui daftar domain yang diizinkan (Shopee dan Tokopedia). Klik dicatat tanpa data pribadi untuk keperluan pelaporan.',
      affiliateS3H: '3. Komisi tidak pernah memengaruhi ranking',
      affiliateS3B: 'Komisi afiliasi — bila ada — tidak memengaruhi skor Finder, urutan katalog, atau rekomendasi. Peringkat selalu berasal dari kecocokan selera, bukan dari komisi.',
      faqTitle: 'Pertanyaan Umum',
      faqIntro: 'Jawaban singkat atas pertanyaan yang paling sering diajukan tentang Senstoria.',
      faqQ1: 'Apa itu Senstoria?',
      faqA1: 'Perpustakaan wewangian pribadi dan alat discovery: simpan koleksi botol, catat pemakaian dan cerita aroma, dan temukan parfum lewat Scent Finder yang menjelaskan alasannya.',
      faqQ2: 'Bagaimana cara kerja skor Finder?',
      faqA2: 'Finder menilai 6 dimensi — notes & family, iklim tropis, acara, ketahanan, ekspresi gender, dan anggaran — lalu menerapkan kalibrasi (penyusutan bukti, cap konflik, dan plafon) yang ditampilkan sebagai poin + adjustment = skor total. Ini bukan model AI terlatih; labelnya adalah pencocokan selera (taste matching).',
      faqQ3: "Apa arti 'Tanpa data'?",
      faqA3: 'Brand resmi tidak menyatakan field tersebut, jadi kami menampilkannya kosong. Kami tidak menebak notes, family, ketahanan, atau occasion dari listing marketplace.',
      faqQ4: 'Apakah Jurnal saya privat?',
      faqA4: 'Ya. Wear log dan cerita aroma hanya terlihat oleh Anda. Ulasan berbeda: ulasan tampil publik hanya setelah disetujui moderasi.',
      faqQ6: 'Bagaimana cara mengekspor atau menghapus data saya?',
      faqA6: 'Ekspor JSON tersedia lewat menu Hak Data di aplikasi. Penghapusan data akun dapat diajukan lewat email DPO (dpo@senstoria.id); penghapusan server penuh sedang disiapkan untuk tahap beta.',
      faqQ7: 'Apakah Senstoria menjual parfum?',
      faqA7: 'Belum pada Stage 1. Saat ini Anda membeli lewat toko resmi di marketplace melalui tautan Beli. Penjualan langsung hanya dibuka lewat gerbang metrik dan legal tahap berikutnya.',
      // Fase N10 (C-04): tanggal terakhir diperbarui per tab legal.
      lastUpdated: 'Terakhir diperbarui: {0}',
      updatedPrivacyDate: '28 November 2026',
      updatedLegacyDate: '30 Oktober 2026',
    },
    authModal: {
      titleSignin: 'Masuk ke Senstoria',
      titleSignup: 'Daftar Akun Baru',
      subtitleSignin: 'Akses lemari parfum dan catatan scent diary kamu di semua perangkat.',
      subtitleSignup: 'Daftar untuk menyimpan lemari parfum dan scent diary kamu di semua perangkat.',
      tabSignin: 'Masuk Email',
      tabSignup: 'Daftar',
      emailLabel: 'Alamat Email',
      emailPlaceholder: 'nama@email.com',
      passwordLabel: 'Kata Sandi',
      passwordPlaceholder: 'Minimal 6 karakter',
      showPassword: 'Tampilkan kata sandi',
      hidePassword: 'Sembunyikan kata sandi',
      consentPrefix: 'Saya menyetujui ',
      consentMiddle: ' dan ',
      consentSuffix: ' Senstoria.',
      termsLink: 'Syarat Penggunaan',
      privacyLink: 'Kebijakan Privasi',
      submitSignin: 'Masuk',
      submitting: 'Memproses…',
      submitSignup: 'Daftar Sekarang',
      authBack: 'Kembali',
      authSwitchToSignup: 'Belum punya akun? Daftar',
      authSwitchToSignin: 'Sudah punya akun? Masuk',
      providerGoogle: 'Masuk dengan Google',
      providerApple: 'Masuk dengan Apple',
      providerDivider: 'atau',
      resendVerification: 'Kirim ulang link verifikasi',
      verificationResent: 'Link verifikasi sudah dikirim ulang. Periksa kotak masukmu — periksa juga folder spam.',
      passwordRulesTitle: 'Aturan kata sandi',
      passwordMinLength: 'Minimal 6 karakter',
      passwordRuleMet: 'Terpenuhi',
      passwordRuleUnmet: 'Belum terpenuhi',
    },
    buySheet: {
      opsiPembelianRepurchaseResmi: "Opsi Pembelian & Repurchase Resmi",
      opsiPembelianKatalog: 'Opsi Pembelian',
      beliDiEcommerce: 'Beli di E-Commerce',
      hargaReferensi: "Harga Referensi:",
      pilihMitraMarketplaceResmi: "Pilih Mitra Marketplace Resmi:",
      beliResmiDiShopeeMall: "Beli Resmi di Shopee Mall",
      beliResmiDiTokopediaOfficial: "Beli Resmi di Tokopedia Official",
      kamiBisaMenerimaKomisiJikaKamuMembel: "Kami bisa menerima komisi jika kamu membeli lewat tautan ini. Komisi tidak memengaruhi skor kecocokanmu.",
      originTierLocal: 'Artisan Indonesia',
      originTierGlobal: 'Global Designer',
      addToBag: 'Masukkan ke Bag',
    },
    catalogView: {
      katalogTerkurasi: "Katalog terkurasi",
      eksplorasiKoleksiParfum: "Eksplorasi Koleksi Parfum",
      menampilkan0DariTotal1Parfum: "Menampilkan {0} dari total {1} parfum",
      cariNamaParfumBrandAtauNotesCthBerg: "Cari nama, brand, atau notes",
      searchLabel: 'Cari nama, brand, atau notes',
      clearLabel: 'Hapus pencarian',
      semuaAroma: "Semua Aroma",
      filterAktif: "Filter Aktif:",
      hapusSemua: "Hapus Semua",
      filterHeading: "Filter",
      sesuaikanKriteriaPencarianParfum: "Sesuaikan kriteria pencarian parfum",
      hapus: "Hapus",
      tampilkan0Parfum: "Tampilkan {0} Parfum",
      hargaReferensi: "Harga referensi:",
      sortLabel: 'Urutkan:',
      sortOptions: [
      { value: 'name-asc', label: 'Nama (A–Z)' },
      { value: 'name-desc', label: 'Nama (Z–A)' },
      { value: 'brand-asc', label: 'Brand (A–Z)' },
      { value: 'year-desc', label: 'Terbaru Dulu' },
      { value: 'price-asc', label: 'Harga (Terendah)' },
      { value: 'price-desc', label: 'Harga (Tertinggi)' },
    ],
      sortHeading: 'Urutkan',
      occasionHeading: 'Occasion',
      occasionOptions: [
      { value: 'daily', label: 'Harian' },
      { value: 'office', label: 'Kantor' },
      { value: 'casual', label: 'Santai' },
      { value: 'date_night', label: 'Kencan' },
      { value: 'formal', label: 'Formal' },
      { value: 'night_out', label: 'Malam' },
      { value: 'sport', label: 'Olahraga' },
    ],
      heroEyebrow: 'Parfum Terbaru Terbit',
      heroSeeAll: 'Lihat Semua',
      heroViewDetail: 'Lihat Detail',
      tilesTitle: 'Keluarga Aroma',
      suggestionsLabel: 'Saran pencarian',
      suggestionPerfume: 'Parfum',
      suggestionFamily: 'Keluarga',
      suggestionNote: 'Note',
      searchEmptyTitle: "Tidak ada hasil untuk '{0}'.",
      searchTrySuggestion: "Coba '{0}'",
      familyEmptyTitle: 'Belum ada parfum {0} yang terbit.',
      familyEmptyBody: 'Parfum keluarga ini belum terbit di katalog Senstoria — coba keluarga lain atau hapus filter.',
      drawerReset: 'Reset ({0})',
      drawerApply: 'Terapkan',
      removeFilterAria: 'Hapus filter {0}',
      originHeading: 'Asal Brand',
      familyHeading: 'Olfactive Families',
      concentrationHeading: 'Konsentrasi',
      brandHeading: 'Brand Spesifik',
      priceHeading: 'Harga',
      priceMinLabel: 'Harga minimum',
      priceMaxLabel: 'Harga maksimum',
      priceMinPlaceholder: 'Harga...',
      priceMaxPlaceholder: 'Harga...',
      priceReset: 'Atur ulang ke semua harga',
      priceAllLabel: 'Semua harga',
      hideFilters: 'Sembunyikan Filter',
      showFilters: 'Tampilkan Filter',
      filtersHiddenNote: 'Panel filter disembunyikan — tekan Tampilkan Filter untuk mengembalikannya.',
      viewAll: 'Lihat Semua',
      popupApply: 'Tambah',
      popupSearchPlaceholder: 'Cari opsi...',
      popupNoOptions: 'Tidak ada opsi yang cocok dengan pencarian ini.',
      selectedSuffix: 'dipilih',
      originLocal: 'Lokal Indonesia',
      originIntlChip: 'Internasional',
      originIntlLabel: 'Internasional / Global',
      originNoData: 'Negara asal brand belum terverifikasi untuk parfum di katalog ini.',
      genderHeading: 'Untuk Siapa',
      genderFeminine: 'For Her',
      genderMasculine: 'For Him',
      genderUnisex: 'For All',
      genderNoData: 'Label gender belum tersedia untuk parfum di katalog ini.',
      yearHeading: 'Tahun Rilis',
      yearNoData: 'Tahun rilis belum tersedia untuk parfum di katalog ini.',
      reviewHeading: 'Rating',
      reviewNoData: 'Belum ada rating ulasan terverifikasi untuk katalog ini.',
      reviewAndUp: '★ & ke atas',
      emptyTitle: 'Tidak ada parfum yang cocok dengan filter ini',
      emptyBody: 'Coba sesuaikan kombinasi filter atau kata kunci pencarianmu.',
      clearAllFilters: 'Hapus Semua Filter',
      toggleWishlistTitle: 'Alihkan Wishlist',
      saveToWishlistAria: 'Simpan ke wishlist',
      buyButton: 'Beli',
      buyButtonAria: 'Beli {0} {1}',
      priceEstimateTitle: '± = harga dapat berubah di marketplace',
      addToCompareTitle: 'Tambah ke Komparasi',
      addToCompareAria: 'Tambah ke komparasi',
      compareModeToggle: 'Perbandingan Produk',
      compareModeToggleAria: 'Aktifkan mode perbandingan produk',
      compareShort: 'Bandingkan',
      compareModeActiveHint: 'Mode perbandingan aktif — ketuk kartu untuk memilih hingga 3 parfum; ketuk lagi untuk membatalkan. Tombol Love tetap berfungsi sendiri.',
      compareSelectedLabel: 'Terpilih',
      historyLabel: 'Riwayat:',
    },
    compareTray: {
      bukaKomparasi: "Buka Komparasi",
      trayAria: 'Ruang Komparasi Parfum',
      removeTitle: 'Hapus {0}',
      removeAria: 'Hapus {0} dari komparasi',
      slotLabel: '+ Slot {0}',
    },
    compareView: {
      komparasiSisiKeSisi: "KOMPARASI SISI-KE-SISI",
      bandingkanKarakterKomposisiKetahanan: "Bandingkan Karakter, Komposisi & Ketahanan",
      dari3SlotParfumAktif: "dari 3 slot parfum aktif",
      // Fase N10 (J-10/W-38): singular/plural "1 note sama".
      sharedNoteSingular: 'note sama terdeteksi',
      sharedNotePlural: 'notes sama terdeteksi',
      modeSorotPerbedaanAktif: "✓ Mode Sorot Perbedaan Aktif",
      sorotPerbedaanSaja: "Sorot Perbedaan Saja",
      tambahParfum: "Tambah Parfum",
      bandingkanParfum: "Bandingkan Parfum",
      geserTabelUntukMelihatRincian: "Geser tabel untuk melihat rincian",
      kesesuaianIklimPanas: "Kesesuaian Iklim Panas",
      sangatCocokCuacaPanas: "Sangat cocok cuaca panas",
      cocokRuangAcMalam: "Cocok ruang AC / malam",
      hargaNilaiMl: "Harga & Nilai / ml",
      pilihParfumUntukDibandingkan: "Pilih Parfum untuk Dibandingkan",
      bandingkanPiramidaAromaSpesifikasiMaks: "Bandingkan piramida aroma & spesifikasi (maks. 3)",
      cariNamaAtauBrandParfum: "Cari nama atau brand parfum...",
      tidakAdaParfumYangCocok: "Tidak ada parfum yang cocok.",
      tutup: "Tutup",
      buyOnShopee: 'Beli di Shopee',
      buyOnTokopedia: 'Beli di Tokopedia',
      originTierHeading: 'Asal Brand & Tier',
      longevityProjectionHeading: 'Ketahanan & Proyeksi',
      shoppingActionsHeading: 'Aksi Belanja & Coba',
      highlightNotesLabel: '★ Highlight Catatan:',
      sharedNoteLabel: '★ Catatan bersama',
      removeTitle: 'Hapus',
      addSlotButton: '+ Tambah Slot {0}',
      highlightNotesExplanation: 'Menandakan aroma notes yang dimiliki bersama oleh semua parfum yang sedang kamu bandingkan ({0}).',
      perBottleSize: 'Per botol {0}ml',
    },
    libraryView: {
      koleksiPribadi: "Koleksi pribadi",
      segmentWardrobe: 'Lemari',
      segmentJournal: 'Jurnal',
      lemariWewangianScentDna: "Lemari Wewangian & Scent DNA",
      botolAktif: "botol aktif",
      favorit: "favorit",
      valuasiKoleksi: "Valuasi Koleksi",
      tambahBotolKeLemari: "Tambah Botol ke Lemari",
      sedangDipakai: "Sedang Dipakai",
      favorit2: "Favorit",
      kenanganBotolHabis: "Kenangan & Botol Habis",
      dashboardScentDna: "Analisis Scent DNA",
      shelfButtonWearing: "Dipakai",
      shelfButtonFavorites: "Disukai",
      shelfButtonMemories: "Kenangan",
      botolAktifYangSaatIniTersediaDiMeja: "Botol aktif yang saat ini tersedia di meja rias atau lemari aromamu. Klik \"Catat Semprot\" untuk melacak pengurangan volume secara otomatis.",
      bukaBukuHarianCerita: "Buka Buku Harian & Cerita →",
      menipis20: "Menipis (≤20%)",
      dipakai: "dipakai",
      editVolume: "Edit Volume",
      wewangianYangMenarikMinatmuDanInginK: "Parfum yang ingin kamu beli. Item wishlist belum dimiliki dan tidak dihitung sebagai botol koleksi.",
      hapusDariWishlist: "Hapus dari wishlist",
      sudahPunyaPindahKeLemari: "Sudah Punya (Pindah ke Lemari)",
      cobaDulu: "Coba Dulu",
      lihatDetail: "Lihat Detail",
      wewangianYangMenjadiIdentitasKhasDan: "Wewangian yang menjadi identitas khas dan signature scent terbaik dalam rotasimu.",
      aromaKhasYangSelaluMemberiRasaTenang: "Aroma khas yang selalu memberi rasa tenang dan percaya diri setiap hari.",
      catatanDiary: "Catatan diary",
      arsipBotolYangTelahKosongAtauAromaM: "Arsip botol yang telah kosong atau aroma masa lalu yang memiliki kenangan emosional berharga.",
      habis0Ml: "Habis (0 ml)",
      telahDisemprotSebanyak0KaliSelamaMen: "Telah disemprot sebanyak {0} kali selama menemani aktivitasmu.",
      profilScentDnaMembutuhkanMinimal3Par: "Profil Scent DNA Membutuhkan Minimal 3 Parfum",
      tambahkanMinimal3ParfumKeLemarimuUnt: "Scent DNA membaca karakter aromamu dari isi lemarimu — makin banyak botol, makin tajam profilnya.",
      lihatWishlistDiDiscover: "Lihat Wishlist di Discover",
      profilDnaAromaPribadi: "Profil DNA Aroma Pribadi",
      karakterUtama0Devotee: "Karakter Utama: {0} Devotee",
      memuatVisualisasiRadar: "Memuat visualisasi radar...",
      kesesuaianIklimTropisIndonesia: "Kesesuaian Iklim Tropis Indonesia",
      siangTerikOutdoorTropis: "Siang Terik Outdoor Tropis",
      ruangBerAcSeharianKantor: "Ruang Ber-AC Seharian (Kantor)",
      malamHariCuacaHujan: "Malam Hari & Cuaca Hujan",
      totalVolumeTersisa: "Total Volume Tersisa:",
      rataRataSisaIsiBotol: "Rata-rata Sisa Isi Botol:",
      totalNilaiKoleksi: "Total Nilai Koleksi:",
      tambahParfumKeLemarimu: "Tambah Parfum ke Lemarimu",
      kurasiKoleksiBotolParfumPersonalmu: "Kurasi koleksi botol parfum personalmu",
      pilihDariKatalog0Kurasi: "Pilih dari Katalog ({0} Kurasi)",
      pilihUkuranBotolMl: "Pilih Ukuran Botol (ml)",
      ukuranPenuhMl: "Ukuran Penuh (ml)",
      editVolumeSisaBotol: "Edit Volume & Sisa Botol",
      perbaruiSisaVolumeCairanBotolParfum: "Perbarui sisa volume cairan botol parfum",
      favoriteToggleTitle: 'Alihkan Favorit',
      saveToFavoriteAria: 'Simpan ke favorit',
      favoriteBadgeAria: 'Favorit',
      dnaMatchBadge: 'COCOK DENGAN DNA',
      openDetails: 'Buka Detail →',
      chooseCatalogData: 'Pilih Data Kurasi Katalog Saja →',
      remainingLiquidLabel: 'Sisa Cairan Saat Ini (ml)',
      fullSizeLabel: 'Ukuran Penuh: {0} ml',
      percentRemaining: 'tersisa',
      saveBottleToWardrobe: 'Simpan Botol ke Lemari',
      dnaRecsHeading: 'Rekomendasi Parfum Kurasi Khusus Scent DNA Kamu',
      dnaRecsSubtitle: 'Dipilih dari katalog karena selaras dengan aroma {0} dan piramida notes favoritmu',
      searchCatalogLabel: 'Cari Parfum di Katalog',
      brandNameLabel: 'Nama Brand',
      variantNameLabel: 'Nama Varian Parfum',
      duplicateNotice: 'Parfum ini sudah ada di katalog kurasi kami dengan data notes terverifikasi.',
      initialStatusLabel: 'Status Awal',
      markFavoriteLabel: 'Tandai sebagai Parfum Favorit',
      makeFavoriteLabel: 'Jadikan Parfum Favorit',
      deleteBottleLabel: 'Hapus Botol',
      searchPlaceholder: 'Ketik nama atau brand (cth: HMNS, Oullu)...',
      brandExamplePlaceholder: 'Contoh: Le Labo, HMNS, atau Artisan Lokal',
      variantExamplePlaceholder: 'Contoh: Santal 33, Orgasm, Vanilla Mist',
      coverPhotoLabel: 'Foto Produk Cover',
      coverPhotoHint: 'Foto diperkecil dan disimpan di perangkat ini bersama parfum manualmu, tidak diunggah ke server.',
      coverPhotoRemove: 'Hapus foto',
      coverPhotoError: 'Foto tidak bisa diproses. Coba file gambar lain.',
      coverPhotoAlt: 'Foto cover parfum',
    },
    wishlistView: {
      title: 'Wishlist',
      edit: 'Edit',
      done: 'Selesai',
      backToLibrary: 'Kembali ke Lemari',
      emptyTitle: 'Belum ada Wishlist.',
      exploreCatalog: 'Jelajahi Katalog',
      removeFromWishlist: 'Hapus {0} dari Wishlist',
      sizeSheetTitle: 'Ukuran — {0}',
      sizeSheetSubtitle: 'Pilih ukuran botol sebelum masuk Lemari.',
      addToLibrary: 'Tambahkan ke Lemari',
    },
    // Discover (Des 2026) — hub penemuan: 4 kartu ke layar yang sudah ada.
    discoverView: {
      title: 'Temukan',
      intro: 'Semua jalan menemukan aroma yang cocok — kuis, dari lemarimu, kurator, coba decant, dan daftar parfum yang ingin kamu coba.',
      heroCta: 'Mulai kuis',
      otherWaysHeading: 'Jalan lain',
      finderTitle: 'Scent Finder',
      finderBody: 'Jawab kuis singkat dan lihat % kecocokan parfum dengan seleramu.',
      fromShelfTitle: 'Dari Lemari Kamu',
      fromShelfBody: 'Pilih sampai tiga parfum yang kamu cintai — kami carikan kerabat aromanya dari notes bersama.',
      curatorTitle: 'Tanya Kurator',
      curatorBody: 'Tanya dengan kata-katamu sendiri. Kurator memandu ke Finder — tidak memilih produk, tidak mengubah skor.',
      tryItFirstTitle: 'Coba Dulu',
      tryItFirstBody: 'Decant 5 ml / 10 ml — hadir saat peluncuran.',
      wishlistTitle: 'Wishlist',
      wishlistBody: 'Daftar parfum yang ingin kamu coba.',
    },
    fromShelfView: {
      title: 'Dari Lemari Kamu',
      intro: 'Pilih sampai tiga parfum yang sudah kamu cintai. Kami cocokkan notes bersamanya dengan {0} parfum terbit di katalog kami saat ini — katalognya masih kecil dan terus tumbuh, jadi hasilnya apa adanya.',
      progressNone: 'Mulai dari satu parfum yang paling kamu cintai.',
      progressOne: 'Awal yang baik. Tambah lagi supaya profil seleramu lebih terbaca.',
      progressTwo: 'Satu lagi untuk profil paling utuh.',
      progressThree: 'Tiga favorit terkumpul — ini profil seleramu.',
      slotEmpty: 'Belum dipilih',
      removePick: 'Hapus {0} dari pilihan',
      clearPicks: 'Hapus semua pilihan',
      share: 'Bagikan pilihan',
      shareCopied: 'Tautan tersalin',
      shareFailed: 'Tautan gagal disalin',
      fromLemariHeading: 'Favorit di lemarimu',
      searchLabel: 'Cari parfum di katalog',
      searchPlaceholder: 'Cari nama atau brand…',
      searchNoResults: 'Tidak ada parfum terbit yang cocok dengan pencarian itu.',
      resultsHeading: 'Berkerabat dengan favoritmu',
      resultsCountOne: '{0} parfum',
      resultsCountMany: '{0} parfum',
      reasonsLabel: 'Notes bersama',
      refineHeading: 'Saring hasil',
      tabAll: 'Semua',
      tabTop: 'Top',
      tabHeart: 'Heart',
      tabBase: 'Base',
      genderAll: 'Semua',
      sortLabel: 'Urutkan',
      sortMatch: 'Kecocokan',
      sortName: 'Nama A–Z',
      clearFilters: 'Hapus saringan',
      removeFilter: 'Hapus saringan {0}',
      emptyNoPicksTitle: 'Belum ada pilihan',
      emptyNoPicksBody: 'Pilih satu parfum favoritmu — dari lemarimu atau dari katalog — dan kerabat aromanya muncul di sini, lengkap dengan notes yang mereka bagi.',
      emptyNoMatchesTitle: 'Belum ada kerabat di katalog',
      emptyNoMatchesBody: 'Katalog kami masih kecil, jadi belum ada parfum terbit yang berbagi notes dengan pilihanmu. Coba favorit lain, atau cicipi dulu lewat decant sebelum berkomitmen.',
      emptyNoMatchesCta: 'Lihat Coba Dulu',
      emptyFilteredNotes: 'Saringan notes menyisihkan semuanya. Longgarkan satu notes untuk melihat hasil lagi.',
      emptyFilteredGender: 'Saringan gender menyisihkan semuanya. Kembalikan ke Semua untuk melihat hasil lagi.',
      emptyFilteredBoth: 'Kombinasi saringan notes dan gender menyisihkan semuanya. Longgarkan salah satunya untuk melihat hasil lagi.',
    },
    fragranceLibrary: {
      title: 'Fragrance Library',
      subtitle: 'Katalog afiliasi — semua parfum terbit, beli resmi lewat Shopee dan Tokopedia.',
    },
    curatorView: {
      title: 'Tanya Kurator',
      intro: 'Tanya soal aroma dengan kata-katamu sendiri. Kurator memandu ke Finder — ia tidak memilih produk dan tidak mengubah skor.',
      backLabel: 'Kembali',
      inputPlaceholder: 'Tanya soal aroma…',
      inputLabel: 'Tanya soal aroma',
      send: 'Kirim',
      you: 'Kamu',
      curator: 'Kurator',
      exampleLabel: 'CONTOH',
      openFinder: 'Buka Finder',
      viewDetail: 'Lihat Detail',
      validatedLabel: 'penjelasan tervalidasi',
      rephrasedLabel: 'di-rephrase LLM',
      exampleQuestion: 'Aroma apa yang tenang untuk hari hujan?',
      exampleHeadline: 'Yang tenang biasanya Woody yang hangat, bukan yang manis.',
      exampleGuidance: 'Coba jawab tiga hal di Finder: keluarga “Woody”, suasana “malam yang sejuk”, dan ketahanan “sehari penuh”.',
      exampleRainNote: 'Finder tidak punya pilihan hujan — “malam yang sejuk” adalah pilihan terdekat: Finder menilai udara malam yang sejuk, bukan hujan itu sendiri.',
      askCuratorLink: 'Tidak tahu istilah nota? Tanya Kurator',
    },
    profileView: {
      title: 'Profil',
      editProfile: 'Edit Profil',
      signIn: 'Masuk',
      guestName: 'Tamu',
      guestSubtitle: 'Masuk untuk melihat profilmu.',
      memberSince: 'Member sejak {0}',
      orders: 'Pesanan',
      scentDna: 'Scent DNA',
      tryItFirst: 'Coba Dulu',
      settings: 'Pengaturan',
      inbox: 'Inbox',
      inboxSub: 'Pesan sistem Senstoria',
      membership: 'Keanggotaan',
      membershipSub: 'Status akun, tanpa poin',
      visibility: 'Visibilitas Profil',
      about: 'Tentang Versi Ini',
      aboutSub: 'Versi aplikasi & lisensi',
      legalHeading: 'Informasi & Legal',
      shortcutsLabel: 'Jalan pintas profil',
      backToHome: 'Kembali ke Beranda',
    },
    streakInvite: {
      cardLabel: 'hari berturut-turut memakai parfum',
      cardLabelSingular: 'hari berturut-turut memakai parfum',
      shareButton: 'Bagikan streak',
      shareSheetTitle: 'Bagikan streakmu',
      shareText: '{0} hari berturut-turut memakai parfum',
      shareTextSingular: '{0} hari berturut-turut memakai parfum',
      shareAction: 'Bagikan',
      copyText: 'Salin teks',
      copied: 'Tersalin',
      todayPending: 'Catat semprot hari ini untuk melanjutkannya.',
      todayDone: 'Sudah tercatat hari ini.',
      weekStripSummary: '{0} dari 7 hari terakhir tercatat',
      guestTitle: 'Streak semprotmu',
      guestBody: 'Masuk untuk mulai menghitung hari berturut-turut kamu memakai parfum. Jurnalmu tetap privat.',
      emptyTitle: 'Mulai streak pertamamu',
      emptyBody: 'Catat semprot di hari yang sama saat kamu memakai parfum, dan hari itu terhitung. Streak adalah catatan ritme pribadimu — bukan lomba. Catat lewat tombol Catat Semprot di Lemari.',
      inviteHeading: 'Ajak teman',
      inviteRowSub: 'Tautan undangan pribadimu',
      inviteSheetTitle: 'Ajak teman ke Senstoria',
      inviteBody: 'Kirim tautan pribadimu. Teman yang bergabung lewat tautan ini tahu kamu yang mengajaknya — tanpa hadiah, tanpa peringkat.',
      inviteTransparency: 'Temanmu akan melihat @handle-mu di halaman undangan. Jurnalmu tetap privat.',
      copyLink: 'Salin tautan',
      shareLink: 'Bagikan tautan',
      inviteShareText: 'Aku memakai Senstoria untuk mencatat parfumku. Gabung lewat tautanku: {0}',
      noHandleTitle: 'Kamu belum punya @handle',
      noHandleBody: 'Tautan undangan memakai @handle-mu. Atur username dulu di Edit Profil, lalu kembali ke sini.',
      qrAlt: 'Kode QR tautan undanganmu',
      invitedBy: 'Diajak oleh @{0}',
      statHeading: 'Streak',
      statCurrentLabel: 'Streak saat ini',
      statLongestLabel: 'Streak terpanjang',
      statDays: '{0} hari',
      statDaysSingular: '{0} hari',
      momentDayTitle: 'Hari ke-{0}',
      momentExtendBody: 'Streak-mu berlanjut hari ini.',
      momentRestartBody: 'Awal baru untuk ritmemu.',
      momentStartBody: 'Streak pertamamu dimulai hari ini.',
      momentDismiss: 'Lanjut',
    },
    username: {
      label: "Username",
      set: "Atur username",
      invalid: "Gunakan 3–20 karakter. Awali dengan huruf a–z, lalu gunakan huruf a–z, angka, atau garis bawah.",
      checking: "Memeriksa ketersediaan…",
      available: "Tersedia",
      taken: "Sudah dipakai",
      checkFailed: "Ketersediaan gagal diperiksa. Coba lagi.",
      saveFailed: "Username gagal disimpan. Coba lagi.",
      race: "Username baru saja dipakai. Pilih yang lain.",
    },
    editProfileView: {
      title: 'Edit Profil',
      changePhoto: 'Ganti Foto',
      photoUnavailable: 'Unggah foto profil belum tersedia. Foto bisa diganti setelah Storage dan unggah admin aktif.',
      nameLabel: 'Nama lengkap',
      emailLabel: 'Email',
      emailHint: 'Email tidak dapat diubah dari sini.',
      save: 'Simpan',
      saved: 'Profil disimpan.',
      backToProfile: 'Kembali ke Profil',
      signInRequired: 'Masuk dulu untuk mengubah profil.',
      nameRequired: 'Nama tidak boleh kosong.',
    },
    settingsView: {
      title: 'Pengaturan',
      email: 'Email',
      changePassword: 'Ganti Kata Sandi',
      passwordSent: 'Tautan ganti kata sandi dikirim ke emailmu.',
      passwordFailed: 'Gagal mengirim tautan. Coba lagi.',
      linkedAccounts: 'Akun Tertaut',
      language: 'Bahasa',
      privacy: 'Privasi',
      privacySub: 'Kebijakan Privasi · Ketentuan',
      visibility: 'Visibilitas Profil',
      notifications: 'Preferensi Notifikasi',
      notificationsSub: 'Parfum baru terbit',
      about: 'Tentang Versi Ini',
      deleteAccount: 'Hapus Akun',
      signOut: 'Keluar',
      backToProfile: 'Kembali ke Profil',
      guestEmailSub: 'Masuk untuk melihat email',
    },
    languageView: {
      title: 'Pilih Bahasamu',
      subtitle: 'Bahasa mengganti seluruh aplikasi. Pilihanmu disimpan di akunmu.',
      english: 'English',
      indonesian: 'Bahasa Indonesia',
      done: 'Selesai',
    },
    inboxView: {
      title: 'Inbox',
      emptyTitle: 'Belum ada pesan.',
      emptyBody: 'Pesan sistem Senstoria akan muncul di sini.',
      welcomeTitle: 'Selamat datang di Senstoria',
      welcomeSub: 'Artikel sambutan',
      backToProfile: 'Kembali ke Profil',
      backToInbox: 'Kembali ke Inbox',
      articleP1: 'Senstoria adalah Perpustakaan Aroma Pribadi & Pencari Selera — tempat koleksi parfummu tersimpan sebagai ingatan, bukan sekadar daftar belanja.',
      articleP2: 'Catat koleksimu, kenali DNA aroma tubuhmu, dan temukan rekomendasi objektif tanpa klaim berlebihan dan bebas risiko zonk.',
      articleP3: 'Mulailah dalam 3 langkah: temukan signature scent lewat Scent Finder, tambahkan botol pertama ke Lemari, lalu catat semprotan pertamamu di Buku Harian.',
      articleP4: 'Jurnal (wear log dan cerita aroma) bersifat privat: tidak pernah ditampilkan kepada pengguna lain.',
      shippedTitle: 'Pesananmu telah dikirim',
      shippedSub: 'Pesanan {0} sedang dalam perjalanan.',
    },
    onboardingView: {
      splashContinue: 'Lanjutkan',
      welcomeCopy: 'Perpustakaan parfum pribadimu — ingatan dulu, belanja belakangan.',
      welcomeStart: 'Mulai',
      welcomeSignIn: 'Masuk',
      skip: 'Lewati',
      openerTitle: 'Untuk mempersonalisasi pengalamanmu, ceritakan sedikit tentang seleramu.',
      continue: 'Lanjut',
      q1Step: 'Langkah 1 dari 2',
      q1Title: 'Parfum apa yang paling sering kamu pakai?',
      q1Sub: 'Jawabanmu mengisi Finder — tidak mengubah skor apa pun.',
      q1All: 'Untuk saya — semua',
      q1Male: 'Untuk saya — pria',
      q1Female: 'Untuk saya — wanita',
      q1Unknown: 'Belum tahu',
      q2Step: 'Langkah 2 dari 2',
      q2Title: 'Keluarga aroma dan suasana apa yang menarik buatmu?',
      q2Sub: 'Pilih semua yang menarik — jawabanmu mengisi Finder, tidak mengubah skor apa pun.',
      q2Woody: 'Woody',
      q2Floral: 'Floral',
      q2Fresh: 'Fresh',
      q2Amber: 'Amber',
      q2Rainy: 'Untuk hujan',
      q2Night: 'Untuk malam hari',
      doneTitle: 'Kamu sudah siap!',
      doneExplore: 'Jelajahi Aplikasi',
    },
    signedInView: {
      title: 'Kamu sudah masuk',
      greeting: 'Selamat datang kembali, {name}.',
      continue: 'Mulai Menjelajah',
    },
    notificationsView: {
      title: 'Preferensi Notifikasi',
      intro: 'Jangan lewatkan parfum baru. Atur pengingat default.',
      newReleases: 'Parfum baru terbit',
      orderUpdates: 'Update pesanan',
      orderUpdatesNote: 'Beri tahu saat status pesananmu berubah.',
      reminderLabel: 'Pengingat',
      reminderWeek: '1 minggu sebelumnya',
      reminderDay: '1 hari sebelumnya',
      reminderMinutes: '15 menit sebelumnya',
      phoneNote: 'Kamu bisa mengatur izin notifikasi di Pengaturan HP.',
      confirm: 'Konfirmasi',
      saved: 'Preferensi disimpan.',
      backToSettings: 'Kembali ke Pengaturan',
    },
    visibilityView: {
      title: 'Visibilitas Profil',
      intro: 'Pilih siapa yang bisa melihat profil dan aktivitasmu.',
      optionEveryone: 'Semua orang',
      optionMembers: 'Anggota saja',
      optionPrivate: 'Privat',
      note: 'Jurnal tetap privat.',
      saved: 'Visibilitas disimpan.',
      backToSettings: 'Kembali ke Pengaturan',
    },
    aboutView: {
      title: 'Tentang Versi Ini',
      versionLabel: 'Versi',
      licenseTitle: 'Lisensi pola antarmuka',
      licenseBody: 'Pola antarmuka Senstoria diadaptasi dari studi pola aplikasi Nike. Tanpa aset, gambar, logo, atau merek Nike.',
      backToSettings: 'Kembali ke Pengaturan',
    },
    membershipView: {
      title: 'Keanggotaan',
      statusLabel: 'Status akun',
      statusActive: 'Anggota terdaftar',
      emailVerified: 'Email terverifikasi',
      emailUnverified: 'Email belum terverifikasi',
      memberSince: 'Member sejak {0}',
      backToProfile: 'Kembali ke Profil',
      signInRequired: 'Masuk untuk melihat keanggotaanmu.',
    },
    ordersView: {
      title: 'Pesanan',
      emptyTitle: 'Belum ada pesanan.',
      emptyBody: 'Kamu belum memiliki pesanan. Pesanan akan muncul di sini setelah kamu menyelesaikan pembayaran.',
      exploreCatalog: 'Jelajahi Katalog',
      backToProfile: 'Kembali ke Profil',
      signInRequired: 'Masuk dulu untuk melihat pesananmu.',
      signInButton: 'Masuk Akun',
      statusBaru: 'Baru',
      statusDibayar: 'Dibayar',
      statusDikirim: 'Dikirim',
      statusSelesai: 'Selesai',
      statusBatal: 'Batal',
      cancelOrder: 'Batalkan Pesanan',
      cancelConfirmTitle: 'Batalkan pesanan ini?',
      cancelConfirmBody: 'Pesanan {0} akan dibatalkan. Pesanan yang sudah dikirim tidak bisa dibatalkan.',
      cancelConfirmButton: 'Ya, batalkan',
      cancelKeepButton: 'Tetap lanjutkan pesanan',
      cancelledToast: 'Pesanan dibatalkan.',
      cancelFailed: 'Pesanan gagal dibatalkan. Coba lagi.',
      detailTitle: 'Detail Pesanan',
      itemsLabel: 'Item',
      shippingLabel: 'Pengiriman',
      trackingLabel: 'No. resi',
      noTracking: 'Belum ada nomor resi.',
      paymentLabel: 'Pembayaran',
      midtransLabel: 'Midtrans',
      orderDateLabel: 'Tanggal pesanan',
      viewDetail: 'Lihat detail',
      backToList: 'Kembali ke daftar pesanan',
    },
    scentDnaView: {
      title: 'Scent DNA',
      backToProfile: 'Kembali ke Profil',
      // Fase N10 (P15 + J-02): halaman tenang DNA dari Profil.
      gateTitle: 'Membutuhkan minimal 3 parfum.',
      gateBodyPublished: 'Katalog saat ini menampilkan {0} parfum terbit.',
      gateBodyCustom: 'Tambahkan botolmu sendiri, termasuk botol custom, untuk membentuk DNA.',
      gateProgress: '{0}/3 parfum',
      sentenceDominant: 'DNA-mu didominasi {0} — {1}%.',
      sentenceShare: '{0} membentuk {1}% dari DNA-mu.',
      shareListLabel: 'Pembagian keluarga DNA',
      dimNotesFamily: 'Notes & Family',
      dimLongevity: 'Ketahanan',
      dimGender: 'Gender',
      longevityBandUnder2h: 'Di bawah 2 jam',
      longevityBand2to4h: '2–4 jam',
      longevityBand4to6h: '4–6 jam',
      longevityBand6to8h: '6–8 jam',
      longevityBandOver8h: 'Lebih dari 8 jam',
      genderFeminine: 'Feminin',
      genderMasculine: 'Maskulin',
      genderUnisex: 'Unisex',
    },
    logWear: {
      catatPemakaianAromaLogWear: "Catat Pemakaian Aroma (Log Wear)",
      kurangkanCairanBotolLacakKebiasaanSem: "Kurangkan cairan botol & lacak kebiasaan semprotanmu",
      pemakaianBerhasilDicatat: "Pemakaian Berhasil Dicatat!",
      dikurangkanDariBotolmu: "dikurangkan dari botolmu.",
      belumAdaBotolAktifDiLemarimuSilakan: "Belum ada botol aktif di lemarimu. Silakan tambahkan botol terlebih dahulu.",
      pilihBotolDariLemarimu: "Pilih Botol dari Lemarimu",
      jumlahSemprotan: "Jumlah Semprotan",
      konteksAcaraPemakaian: "Konteks / Acara Pemakaian",
      suasanaHatiMood: "Suasana Hati (Mood)",
      cuacaSaatDipakai: "Cuaca Saat Dipakai",
      mendapatPujianDariOrangLainHariIni: "Mendapat pujian dari orang lain hari ini",
      catatanSingkatOpsional: "Catatan Singkat (Opsional)",
      cthDisemprotDiKemejaPutihTahan6Jam: "Cth: Disemprot di kemeja putih, tahan 6 jam...",
      simpanCatatanPemakaian: "Simpan Catatan Pemakaian",
      decreaseSprays: 'Kurangi semprotan',
      increaseSprays: 'Tambah semprotan',
    },
    lowBottle: {
      statusSisaBotolParfum: "Status sisa botol parfum",
      tandaiHabis: "Tandai habis",
    },
    productDetail: {
      kembaliKeKatalog: "Kembali ke Katalog",
      kurasiIndependenSenstoria: "Kurasi Independen Senstoria",
      piramidaAroma: "Piramida aroma",
      strukturKomposisiNotesTigaBaris: "Struktur Komposisi Notes Tiga Baris",
      validasiKomunitas: "Validasi komunitas",
      ulasanPemakaiNyataVsKlaimResmiBrand: "Ulasan Pemakai Nyata vs Klaim Resmi Brand",
      klaimResmiBrand: "Klaim Resmi Brand",
      helpfulCount: "{0} orang terbantu",
      hargaBelumTersedia: "Harga belum tersedia",
      sumberMateriPeluncuranResmiBrand: "Sumber: Materi peluncuran resmi brand",
      dataPemakaiSenstoria: "Data Pemakai Senstoria",
      ulasanKomunitas: "ulasan komunitas",
      ketahananNyataKulit: "Ketahanan nyata kulit:",
      proyeksiAroma: "Proyeksi aroma:",
      bersediaMembeliBotolPenuhKembali: "bersedia membeli botol penuh kembali",
      belumCukupUlasan: "Belum cukup ulasan",
      memerlukanMinimal5UlasanTerpublikasiU: "Memerlukan minimal 5 ulasan terpublikasi untuk menampilkan agregat konsensus komunitas.",
      evaluasiKomunitasIndependen: "Evaluasi komunitas independen",
      ulasanMultiKriteriaCeritaAroma: "Ulasan Multi-Kriteria & Cerita Aroma",
      dataKetahananNyataKulitJejakAromaDan: "Data ketahanan nyata kulit, jejak aroma, dan nilai beli dari anggota komunitas Senstoria.",
      tulisCerita: "Tulis Cerita",
      tulisUlasanParfumIni: "Tulis Ulasan Parfum Ini",
      rataRataKomunitas: "Rata-Rata Komunitas",
      ulasan: "ulasan",
      ketahananKulit: "Ketahanan Kulit",
      konsensusIklimTropis: "Konsensus iklim tropis",
      jejakAromaSillage: "Jejak Aroma (Sillage)",
      ramahRuangTertutupAc: "Ramah ruang tertutup / AC",
      niatBeliUlang: "Niat Beli Ulang",
      pastiBeliLagi: "Pasti Beli Lagi",
      tingkatKepuasanTinggi: "Tingkat kepuasan tinggi",
      ulasanPengguna0: "ULASAN PENGGUNA ({0})",
      belumAdaUlasanTerperinciUntukWewangia: "Belum ada ulasan terperinci untuk wewangian ini. Jadilah yang pertama memberikan ulasan!",
      tulisUlasanPertama: "Tulis Ulasan Pertama",
      aromaSerupaDalamKeluarga0: "Aroma Serupa dalam Keluarga {0}",
      aromaSerupaKosong0: "Belum ada parfum lain dalam keluarga {0} di katalog.",
      lihatSemuaDiKatalog: "Lihat Semua di Katalog →",
      inWishlist: 'Di Wishlist',
      addWishlist: 'Wishlist',
      inComparison: 'Dalam Komparasi',
      compareAction: 'Bandingkan',
      shareScentTitle: 'Bagikan Aroma',
      readMore: 'Baca selengkapnya...',
      showLess: 'Tampilkan lebih sedikit',
      tropicalClimate: 'Iklim Tropis',
      heatScore: 'Skor {0} / 5',
      buyShopeeMall: 'Beli di Shopee Mall',
      buyTokopediaOfficial: 'Beli di Tokopedia Official',
      repurchaseLabel: 'Beli Ulang:',
      repurchaseYes: 'Pasti Beli',
      repurchaseMaybe: 'Mungkin',
      formatLabel: 'Format:',
      fullBottle: 'Botol Penuh',
      decantFormat: 'Decant',
      addBottleTitle: 'Tambahkan {0} ke Lemari',
      chooseSizeTitle: 'Pilih ukuran',
      chooseSizeSubtitle: 'Ukuran botol yang tersedia di katalog',
      addBottleSubtitle: 'Catat volume botol, sisa cairan, dan harga beli untuk menghitung statistik Scent DNA',
      bottleAddedTitle: '✓ Botol Berhasil Ditambahkan!',
      bottleAddedBody: 'Tersimpan di rak koleksi lemarimu.',
      saveBottle: 'Simpan Botol',
      shareScentHeading: 'BAGIKAN AROMA',
      promoFreeNote: 'Bebas promosi berbayar. Kami tidak menerima bayaran untuk mengubah skor atau peringkat wewangian ini.',
      durabilityLabel: 'Daya Tahan',
      projectionLabel: 'Proyeksi / Sillage',
      tropicalGuideHeading: 'Panduan Pemakaian di Iklim Tropis Indonesia',
      iklimTanpaData: 'Tanpa data',
      climateOutdoor: 'Outdoor / Siang Hari',
      climateOutdoorTip: 'Gunakan 2–3 semprotan di titik nadi dada atau tengkuk agar tidak terlalu pekat saat berkeringat.',
      climateOffice: 'Ruang Ber-AC / Kantor',
      climateOfficeTip: 'Sillage ramah ruang tertutup, aroma bertahan lembut 6–8 jam tanpa mendistraksi rekan kerja.',
      climateNight: 'Malam & Cuaca Hujan',
      climateNightTip: 'Notes dasar kayu & rempah lebih kaya dan hangat, semprotkan pada pakaian katun untuk ketahanan ekstra.',
      buyViaPartners: 'Beli Resmi Melalui Rekanan Marketplace Terpercaya:',
      addToWardrobe: 'Tambahkan ke Lemariku',
      reviewSillageLabel: 'Sillage:',
      addToBag: 'Masukkan ke Bag',
      addedToBag: 'Ditambahkan ke Bag.',
      furtherExploration: 'Eksplorasi lanjutan',
      bottleStatusLabel: 'Status Botol',
      linkCopied: 'Tautan Tersalin!',
      linkCopyFailed: 'Gagal menyalin tautan. Periksa izin clipboard lalu coba lagi.',
      copyLinkSummary: 'Salin Tautan & Ringkasan Aroma',
      shareWhatsApp: 'Bagikan ke WhatsApp',
      prosLabel: '+ Kelebihan:',
      consLabel: '- Kekurangan:',
      projectionLevel: 'Tingkat {0} / 4',
      pyramidBaseDuration: '3+ jam (Jejak Ketahanan)',
      pyramidHeartDuration: '15 menit – 3 jam (Karakter Utama)',
      pyramidTopDuration: '0 – 15 menit (Kesan Awal)',
      pyramidTopLabel: 'Top Notes',
      pyramidHeartLabel: 'Heart Notes',
      pyramidBaseLabel: 'Base Notes',
      pyramidTopExplainer: 'Yang pertama tercium saat disemprot.',
      pyramidHeartExplainer: 'Jantung aromanya, muncul setelah kesan awal mereda.',
      pyramidBaseExplainer: 'Yang bertahan paling lama di kulit.',
      scentCharacter: 'Karakter aroma: {0}',
      shareButton: 'Bagikan',
      sizeGuideTitle: 'Panduan Ukuran Botol',
      sizeGuideSubtitle: 'Tiga ukuran botol standar — pilih sesuai kebutuhanmu.',
      sizeGuideLink: 'Panduan Ukuran',
      sizeGuide30Title: '30 ml — Botol kecil',
      sizeGuide30Desc: 'Ringan dan mudah dibawa; pas untuk mencoba aroma baru.',
      sizeGuide50Title: '50 ml — Ukuran standar',
      sizeGuide50Desc: 'Pilihan umum untuk pemakaian sehari-hari.',
      sizeGuide100Title: '100 ml — Botol besar',
      sizeGuide100Desc: 'Untuk aroma yang sudah pasti jadi favorit.',
      sizeGuideAvailable: 'Ukuran yang bisa dipilih untuk parfum ini: {0}.',
      productDetailsTitle: 'Lihat Detail Produk',
      detailRowConcentration: 'Konsentrasi',
      detailRowSize: 'Ukuran referensi',
      detailRowPrice: 'Harga referensi',
      detailRowFamily: 'Keluarga aroma',
      detailRowOrigin: 'Asal',
      detailRowYear: 'Tahun rilis',
      detailRowBrandClaims: 'Klaim brand',
      detailWriteReview: 'Tulis Ulasan',
      detailSearchPill: "Search",
      detailSearchAria: "Cari di katalog",
      detailShareProduct: "Bagikan produk",
      detailBagAria: "Bag, {0} item",
      detailGalleryLabel: "Galeri produk",
      detailGalleryPhoto: "Foto produk",
      detailGalleryNotes: "Panel notes aroma",
      detailGallerySecondPhoto: "Foto produk kedua",
      detailSlideOf: "Slide {0} dari {1}",
      detailMainNotes: "Notes utama",
      detailAccordionNotes: "Notes Aroma",
      detailAccordionAbout: "Tentang",
      detailAccordionBuying: "Info pembelian",
      detailAccordionFaq: "Pertanyaan umum",
      detailIntensityLabel: "Intensitas proyeksi",
      detailIntensityLevel1: "Lembut",
      detailIntensityLevel2: "Sedang",
      detailIntensityLevel3: "Kuat",
      detailIntensityLevel4: "Sangat kuat",
      detailIntensityNoData: "Belum ada data intensitas",
      detailLongevityExpected: "Daya tahan diperkirakan",
      detailLongevityNoData: "Belum ada data daya tahan",
      detailGenderRow: "Gender",
      detailBuyingFullSize: "Botol full-size dibeli melalui tautan afiliasi marketplace resmi (Shopee/Tokopedia) di halaman ini — Senstoria tidak menjual botol full-size langsung.",
      detailBuyingDecant: "Decant Try It First (5/10 ml) masuk ke Bag Senstoria untuk mencoba aroma sebelum membeli botol penuh.",
      detailBuyingGated: "Checkout decant belum dibuka sampai pembayaran tersedia; Bag saat ini hanya ringkasan pilihanmu, belum ada pembayaran yang diproses.",
      detailFaqQ1: "Apakah Senstoria menjual botol full-size?",
      detailFaqA1: "Tidak. Botol full-size dibeli di marketplace melalui tautan afiliasi; harga dan ketersediaan mengikuti toko tujuan.",
      detailFaqQ2: "Bisakah mencoba dulu sebelum membeli botol penuh?",
      detailFaqA2: "Itu tujuan decant Try It First 5/10 ml di Bag. Checkout-nya dibuka setelah pembayaran tersedia.",
      detailFaqQ3: "Dari mana harga referensi berasal?",
      detailFaqA3: "Harga referensi dicatat dari sumber resmi brand bila tersedia dan ditampilkan apa adanya; bila belum ada, halaman ini menuliskannya sebagai belum tersedia.",
      detailYouMightLove: "Kamu mungkin suka",
      detailYouMightLoveSub: "Diurutkan dari keluarga aroma dan notes yang sama di katalog terbit.",
      detailYouMightLoveEmpty: "Belum ada parfum terbit lain yang berbagi keluarga atau notes dengan aroma ini.",
      detailLayeringTitle: "Saran layering",
      detailLayeringSub: "Saran dari aturan keluarga komplementer roda Michael Edwards (Floral berpasangan Woody, Ambery berpasangan Fresh) yang berbagi notes — bukan kurasi, coba dulu di kulitmu.",
      detailLayeringPair: "{0} + {1}",
      detailSharedNotes: "{0} notes sama",
      detailSizeNoData: "Ukuran belum ada data",
    },
    review: {
      tulisUlasanParfumKomunitas: "Tulis Ulasan Parfum Komunitas",
      bantuSesamaPecintaAromaDenganDataPem: "Bantu sesama pecinta aroma dengan data pemakaian nyata kulit",
      ulasanMultiKriteriaTerverifikasi: "ULASAN MULTI-KRITERIA TERVERIFIKASI",
      ulasanBerhasilDipublikasikan: "Ulasan Berhasil Dipublikasikan!",
      terimaKasihAtasKontribusiObjektifmuUn: "Terima kasih atas kontribusi objektifmu untuk perpustakaan Senstoria.",
      parfumYangDiulas: "Parfum yang Diulas",
      skorKeseluruhanRating: "Skor Keseluruhan (Rating)",
      luarBiasaMasterpiece: "Luar Biasa / Masterpiece",
      sangatBagus: "Sangat Bagus",
      lumayanStandar: "Lumayan / Standar",
      diBawahEkspektasi: "Di Bawah Ekspektasi",
      mengecewakan: "Mengecewakan",
      dayaTahanNyataKulitLongevity: "Daya Tahan Nyata Kulit (Longevity)",
      jejakAromaSillageProyeksi: "Jejak Aroma (Sillage & Proyeksi)",
      formatYangKamuPakai: "Format yang Kamu Pakai",
      botolPenuhFullBottle: "Botol Penuh (Full Bottle)",
      decantTravelSize510Ml: "Decant / Travel Size (5–10 ml)",
      sampleVial12Ml: "Sample Vial (1–2 ml)",
      niatBeliUlang: "Niat Beli Ulang",
      judulUlasan: "Judul Ulasan",
      ringkasanKesanUtamamuMisalGurihDanHa: "Ringkasan kesan utamamu (misal: Gurih dan hangat untuk malam hari)",
      ulasanLengkapWajib: "Ulasan Lengkap (Wajib)",
      ceritakanEvolusiAromaDariTopNotesHin: "Ceritakan evolusi aroma dari top notes hingga drydown, bagaimana aromanya bereaksi terhadap panas kulitmu...",
      kelebihanPisahkanDenganKoma: "+ Kelebihan (Pisahkan dengan koma)",
      kekuranganPisahkanDenganKoma: "- Kekurangan (Pisahkan dengan koma)",
      kebijakanIntegritasUlasanmuAkanTerbit: "Kebijakan Integritas: Ulasanmu akan terbit secara transparan tanpa intervensi komersial dari brand manapun.",
      batal: "Batal",
      kirimUlasanSekarang: "Kirim Ulasan Sekarang",
      prosExamplePlaceholder: 'Aroma ramah kantor, botol kokoh, banyak pujian',
      consExamplePlaceholder: 'Terlalu manis untuk siang terik, sprayer agak keras',
    },
    diaryView: {
      catatanAroma: "Catatan Aroma",
      bukuHarianAromaMemori: "Buku Harian Aroma & Memori",
      bukuHarianSemprotCeritaAroma: "Buku Harian Semprot & Cerita Aroma",
      catatSemprotan1TapOtomatisMengurangi: "Catat semprotan 1-tap otomatis mengurangi sisa cairan botol, rangkai cerita aroma yang terikat kenangan dengan autosave draft, dan bagikan ulasan multi-kriteria jujur.",
      tulisCerita: "Tulis Cerita",
      tulisUlasanBaru: "Tulis Ulasan Baru",
      botolAktifDiLemari: "botol aktif di lemari",
      pujianDiterima: "Pujian Diterima",
      pencatatanSpontan: "Pencatatan spontan",
      rotasiTeratas: "Rotasi Teratas",
      ceritaTersimpan: "Cerita Tersimpan",
      n1LogPemakaianHarian: "Log harian",
      n2CeritaAromaMemori: "Cerita",
      n3UlasanMultiKriteria: "Ulasan",
      cariDiBukuHarianCerita: "Cari di buku harian & cerita...",
      semuaParfum: "Semua Parfum",
      aksiCepatPemakaian: "Aksi Cepat Pemakaian",
      catatSemprotanHariIni: "Catat Semprotan Hari Ini",
      // Fase N10 (B1): "Hari Ini" + Arsip di tab wear log.
      todayHeading: 'Hari Ini',
      archiveHeading: 'Arsip',
      noEntryToday: 'Belum ada entri hari ini.',
      belumAdaBotolAktifDiLemariKoleksimu: "Belum ada botol aktif di lemari koleksimu. Tambahkan botol terlebih dahulu untuk mencatat semprotan harian.",
      bukaLemariKoleksi: "Buka Lemari Koleksi",
      semprotanBerhasilDicatatKeBukuHarian: "Semprotan berhasil dicatat ke buku harian! Volume botol otomatis dikurangi.",
      pilihBotolYangDipakai: "Pilih Botol yang Dipakai",
      jumlahSemprotan: "Jumlah Semprotan",
      konteksAcara: "Konteks / Acara",
      cuacaRuangan: "Cuaca / Ruangan",
      dapatPujianCompliment1: "Dapat pujian / compliment (+1)",
      catatanSingkatOpsionalMisalAromanyaTe: "Catatan singkat (opsional: misal \"Aromanya tetap harum walau naik ojol siang\")",
      simpanKeBukuHarian05Ml: "Simpan ke Buku Harian (-0.5 ml)",
      riwayatSemprotTerkini: "Riwayat Semprot Terkini",
      belumAdaCatatanPemakaianYangCocokDen: "Belum ada catatan pemakaian yang cocok dengan filter.",
      jadikanCerita: "Jadikan Cerita",
      bukaEditorDraft: "Buka Editor Draft →",
      abadikanMemoriCeritaAromamu: "Abadikan Memori & Cerita Aromamu",
      aromaMemilikiKaitanPalingEratDenganM: "Aroma memiliki kaitan paling erat dengan memori dan emosi. Tuliskan momen spesial saat kamu memakai parfum tertentu—draft akan tersimpan otomatis saat mengetik.",
      mulaiMenulisCerita: "Mulai Menulis Cerita",
      pembuatCeritaAroma: "Pembuat Cerita Aroma",
      tulisCatatanMemoriOlfaktif: "Tulis Catatan Memori Olfaktif",
      menyimpan: "Menyimpan…",
      tersimpan: "Tersimpan",
      parfumYangTerikatCeritaIni: "Parfum yang Terikat Cerita Ini",
      judulCerita: "Judul Cerita",
      contohHujanSoreDiKemangHangatnyaVani: "Contoh: Hujan Sore di Kemang & Hangatnya Vanilla",
      suasanaHati: "Suasana Hati",
      konteksAcara2: "Konteks Acara",
      cuacaTempat: "Cuaca / Tempat",
      kisahNarasiMemori: "Kisah & Narasi Memori",
      ceritakanSuasanaHariItuSiapaYangAda: "Ceritakan suasana hari itu, siapa yang ada bersamamu, bagaimana aroma ini berbaur dengan udara sekitar...",
      tagMomenPisahkanKoma: "Tag Momen (Pisahkan koma)",
      buangDraft: "Buang Draft",
      publikasikanCerita: "Publikasikan Cerita",
      linimasaCeritaMemoriAroma: "Linimasa Cerita & Memori Aroma",
      belumAdaCeritaYangCocokDenganFilter: "Belum ada cerita yang cocok dengan filter pencarian.",
      evaluasiKomunitasIndependen: "Evaluasi Komunitas Independen",
      ulasanMultiKriteriaTerverifikasi: "Ulasan Multi-Kriteria Terverifikasi",
      bebasSponsorKomersialDataKetahananNya: "Bebas sponsor komersial. Data ketahanan nyata kulit, sillage, dan niat beli ulang dari anggota terverifikasi.",
      belumAdaUlasanYangSesuaiDenganFilter: "Belum ada ulasan yang sesuai dengan filter.",
      catatSemprotanHariIni2: "Catat Semprotan Hari Ini",
          defaultStoryTitle: "Aroma Hari Ini",
      storyLengthHint: "{0} karakter (minimal 20 karakter untuk publikasi)",
      deleteLogTitle: "Hapus log",
      noDataYet: 'Belum ada data',
      wearLogCount: '{0} catatan semprot',
      storyCount: '{0} cerita',
      reviewCount: '{0} ulasan',
      deleteStoryTitle: 'Hapus cerita',
      hapusCeritaJudul: 'Hapus cerita ini?',
      hapusCeritaIsiNama: 'Hapus cerita untuk “{0}”? Tindakan ini tidak bisa diurungkan.',
      repurchaseLabel: 'Beli Ulang',
      repurchaseYes: '✓ Pasti Beli Lagi',
      repurchaseMaybe: 'Mungkin',
      usageFormatLabel: 'Format Pemakaian',
      fullBottle: 'Botol Penuh',
      decantSample: 'Decant / Sample',
      prosLabel: '+ Kelebihan:',
      consLabel: '- Kekurangan:',
      skinLongevityLabel: 'Daya Tahan Kulit',
      quickLogHint: '-0.5 ml per log · Undo 8 detik',
      privateBadge: 'Privat',
      tagPlaceholder: 'Kemang, Hujan, Senja, Kencan, Nostalgia',
},
    scentDna: {
      dataProfilScentDnaTidakValid: "Data profil Scent DNA tidak valid",
      distribusiKeluargaOlfaktifTidakDapatD: "Distribusi keluarga olfaktif tidak dapat divisualisasikan karena nilai proporsi tidak konsisten (proporsi tidak boleh bernilai negatif dan total harus tepat 100%).",
      dominasiScentDna: "Dominasi Scent DNA",
      parfum: "parfum",
      tambahkanMinimal3ParfumKeLemarimuUnt: "Tambahkan minimal 3 parfum ke lemarimu untuk mengaktifkan analisis Scent DNA.",
      jelajahiKatalog: "Jelajahi Katalog →",
      distribusiKeluargaOlfaktif: "Distribusi Keluarga Olfaktif",
      lihatSebagaiTabelData: "Lihat sebagai tabel data",
      lihatSebagaiGrafikBatang: "Lihat sebagai grafik batang",
      lihatTabel: "Lihat tabel",
      lihatGrafik: "Lihat grafik",
      petaPoligonRadarPandanganSekunder: "Peta Poligon Radar (Pandangan Sekunder)",
      tabelDistribusiKeluargaScentDna: "Tabel Distribusi Keluarga Scent DNA",
      proporsi: "Proporsi (%)",
      total: "Total",
      berdasarkan0Parfum: "Berdasarkan {0} parfum",
      notesDominan: "Notes dominan: ",
      radarStyleCaption: 'Monochrome · 12% Fill',
    },
    finderView: {
      penikmatKebebasanAroma: "Penikmat Kebebasan Aroma",
      kamuMemilikiHidungYangAdaptifDanSiap: "Kamu memiliki hidung yang adaptif dan siap mengeksplorasi wewangian melintasi berbagai keluarga aroma tanpa prasangka.",
      penjelajahHutanHujanAlamSegar: "Penjelajah Hutan Hujan & Alam Segar",
      keseimbanganAntaraKesegaranSitrusYang: "Keseimbangan antara kesegaran sitrus yang membangkitkan energi dan ketenangan kayu cedar serta vetiver yang bersahaja.",
      pencintaKehangatanSenjaNuansaManis: "Pencinta Kehangatan Senja & Nuansa Manis",
      aromaVanilaRempahEksotisDanResinHang: "Aroma vanila, rempah eksotis, dan resin hangat memberimu rasa nyaman, intim, serta memancarkan daya pikat misterius.",
      pencintaHarmoniBotaniRomansaElegan: "Pencinta Harmoni Botani & Romansa Elegan",
      kelopakMawarMelatiLembutDanPeonyMemb: "Kelopak mawar, melati lembut, dan peony memberimu aura anggun yang ramah, bersih, dan memikat.",
      pencariKetenanganHerbalTehKontemporer: "Pencari Ketenangan Herbal & Teh Kontemporer",
      lavenderSageTehHijauDanRempahSejukM: "Lavender, sage, teh hijau, dan rempah sejuk membantumu tetap fokus, tenang, dan jernih sepanjang hari.",
      kuratorAromaPersonal: "Kurator Aroma Personal",
      preferensimuMencerminkanPemilihanWewang: "Preferensimu mencerminkan pemilihan wewangian yang selektif dan disesuaikan dengan suasana hati serta iklim Indonesia.",
      ringkasanTasteProfileDisalinKePapanK: "Ringkasan Taste Profile disalin ke papan klip!",
      tasteProfileBerhasilDisimpanKeProfil: "Taste Profile berhasil disimpan ke profil akunmu!",
      scentFinder6Dimensi: "Scent Finder 6-Dimensi",
      menghitungKecocokanAromamu: "Menghitung Kecocokan Aromamu...",
      mencocokkanPreferensiDenganProfilWewan: "Mencocokkan preferensi dengan profil wewangian objektif",
      kurasiTerkalibrasiSkor60: "Kurasi Terkalibrasi (Skor < 60%)",
      belumAdaKecocokanKuat: "Belum Ada Kecocokan Kuat",
      kombinasiParameterYangSangatKetatMisa: "Kombinasi parameter yang sangat ketat (misal preferensi anggaran hemat dengan ekspektasi ketahanan maksimal atau pantangan notes yang dominan) membatasi kandidat aroma yang memenuhi standar kurasi objektif Senstoria.",
      faktorPembatasTeridentifikasi: "Faktor Pembatas Teridentifikasi:",
      sertakanParfumYangDimiliki: "Sertakan Parfum yang Dimiliki",
      sesuaikanJawabanKuis: "Sesuaikan Jawaban Kuis",
      hasilScentFinder6Dimensi: "Hasil Scent Finder 6-Dimensi",
      // Fase N10 (J-04): penjelasan seri — skor teratas yang sama.
      tieNote: 'Seri: {0} dan {1} sama-sama {2}%. Tidak ada pemenang — keduanya sama cocoknya untuk jawabanmu, jadi urutan di atas bukan peringkat.',
      kurasiWewangianYangSungguhCocok: "Kurasi Wewangian yang Sungguh Cocok",
      dihitungSecaraDeterministikBerdasarkan: "Dihitung secara deterministik berdasarkan pencocokan selera (taste matching) 6 dimensi objektif terhadap profil wewangian resmi. Bebas promosi berbayar.",
      sertakanParfumYangSayaMiliki: "Sertakan parfum yang saya miliki",
      hanyaBrandLokal: "✓ Hanya Brand Lokal",
      semuaAsalBrand: "Semua Asal Brand",
      ubahPreferensi: "Ubah Preferensi",
      profilSeleraAroma: "Profil Selera Aroma",
      pencintaAroma: "Pencinta Aroma",
      tersalin: "Tersalin!",
      salinProfil: "Salin Profil",
      tersimpan: "Tersimpan!",
      simpanKeAkun: "Simpan ke Akun",
      rekomendasiUtama: "Rekomendasi Utama",
      kecocokanSangatTinggi: "Kecocokan Sangat Tinggi",
      kecocokanBagus: "Kecocokan Bagus",
      rincian6DimensiKecocokanScoringBreakd: "Rincian 6 Dimensi Kecocokan (Scoring Breakdown):",
      jumlahPoinDimensiSamaPersisDenganSko: "Poin dimensi + penyesuaian = skor total",
      penyesuaianBuktiKalibrasiAdjustment: "Penyesuaian Bukti Kalibrasi (Adjustment):",
      karakterPiramidaNotes: "Karakter Piramida Notes:",
      mengapaCocokUntukmuGroundedEvidence: "Mengapa Cocok Untukmu (Grounded Evidence)",
      kemungkinanKurangCocokWeakestDimension: "Kemungkinan Kurang Cocok (Weakest Dimension)",
      catatanIniDihitungSecaraDinamisDariD: "Catatan ini dihitung secara dinamis dari dimensi dengan kecocokan terendah agar kamu terhindar dari salah beli.",
      diWishlist: "Di Wishlist",
      simpanWishlist: "Simpan Wishlist",
      diKomparasi: "Di Komparasi",
      lihatDetailSpecs: "Lihat Detail Specs",
      beliResmiDiShopeeMall: "Beli Resmi di Shopee Mall",
      alternatifTerkualifikasi: "Alternatif Terkualifikasi",
      pilihanAlternatifYangMemenuhiStandar: "Pilihan Alternatif yang Memenuhi Standar",
      disesuaikanDenganPreferensiBelanjaSpes: "Disesuaikan dengan preferensi belanja spesifik",
      kurasiAlternatif: "Kurasi Alternatif",
      koleksiRekomendasiTeratasLainnya: "Koleksi Rekomendasi Teratas Lainnya",
      pilihan: "Pilihan",
      tutupRincian6d: "▲ Tutup Rincian 6D",
      rincianSkor6Dimensi: "▼ Rincian Skor 6 Dimensi",
      pertanyaan0Dari7: "Pertanyaan {0} dari 7",
      keluargaAromaApaYangPalingMenarikBag: "Keluarga aroma apa yang paling menarik bagimu?",
      pilihSatuAtauLebihKategoriAtauPilih: "Pilih satu atau lebih kategori, atau pilih \"Tidak Yakin\" untuk saran terbuka.",
      diManaKamuPalingSeringMemakaiParfum: "Di mana kamu paling sering memakai parfum ini?",
      suhuDanKelembapanIndonesiaSangatMemen: "Suhu dan kelembapan Indonesia sangat memengaruhi kinerja ketahanan aroma.",
      untukMomenApaKamuMencariParfumIni: "Untuk momen apa kamu mencari parfum ini?",
      mencocokkanKesantunanProyeksiDanKonsen: "Mencocokkan situasi yang dinyatakan brand untuk parfum ini.",
      berapaLamaKetahananAromaYangKamuButu: "Berapa lama ketahanan aroma yang kamu butuhkan?",
      ekspektasiRealistisMembantuMencocokkan: "Ekspektasi realistis membantu mencocokkan konsentrasi EDT, EDP, atau Extrait.",
      apaPreferensiEkspresiGenderUntukAroma: "Apa preferensi ekspresi gender untuk aroma ini?",
      membantuMenyaringNuansaAromaMaskulinF: "Membantu menyaring nuansa aroma maskulin, feminin, atau unisex universal.",
      berapaRentangAnggaranYangKamuSiapkan: "Berapa rentang anggaran yang kamu siapkan?",
      senstoriaMenampilkanHargaReferensiResm: "Senstoria menampilkan harga referensi resmi per botol penuh.",
      adakahKarakteristikAromaYangInginKamu: "Adakah karakteristik aroma yang ingin kamu hindari?",
      karakteristikYangDipilihAkanDiberiPen: "Karakteristik yang dipilih akan diberi penalti scoring -20 poin agar kamu tidak kecewa.",
      lewatiKuisLihatHasil: "Lewati Kuis & Lihat Hasil",
      selesaiHitungRekomendasi: "Selesai & Hitung Rekomendasi",
      pertanyaanBerikutnya: "Pertanyaan Berikutnya",
      climateLabel: 'Iklim:',
      climateOutdoor: 'Outdoor Tropis',
      climateIndoor: 'Ruang Ber-AC',
      climateEvening: 'Malam/Cuaca Dingin',
      flexible: 'Fleksibel',
      occasionLabel: 'Situasi:',
      occasionOffice: 'Kantor/Harian',
      occasionDating: 'Kencan/Santai',
      occasionFormal: 'Pesta/Formal',
      occasionSport: 'Olahraga',
      longevityLabel: 'Ketahanan:',
      longevityLight: '3–5 Jam',
      longevityModerate: '6–8 Jam',
      longevityLong: '8–12+ Jam',
      budgetLabel: 'Anggaran:',
      noDataFit: 'Tanpa Data',
      anyFit: 'Bebas',
      saveWishlistTitle: 'Simpan Wishlist',
      detailSpecs: 'Detail Specs →',
      matchScore: 'Match Score',
      adjustmentLabel: 'Penyesuaian:',
      dimensionFitLabel: 'Kecocokan dimensi',
      fitExplanation: 'Poin dimensi + penyesuaian = skor total. % menunjukkan kecocokan dimensi, bukan turunan poin.',
      savedAnswersNote: 'Jawaban tersimpan dari kunjungan sebelumnya dimuat. Tekan Mulai dari awal untuk menghapusnya.',
      savedAnswersWarning: 'Hasil ini memakai jawaban tersimpan dari kunjungan sebelumnya.',
      startOver: 'Mulai dari awal',
      skippedRunNote: 'Hasil ini memakai default Fleksibel/Bebas (kuis dilewati), bukan jawaban tersimpan.',
      noAdjustmentNote: 'Tidak ada penyesuaian: poin dimensi sudah sama dengan skor total.',
      budgetConstraintNote: 'Anggaran < Rp 250.000 membatasi ketersediaan konsentrasi Extrait/EDP tinggi.',
      avoidancePenaltyNote: 'Beberapa catatan yang dihindari ({0} filter) memicu penalti scoring.',
      ownedExcludedNote: '{0} parfum di Pustakamu saat ini dikecualikan dari hasil pencarian.',
      longevityTip: 'Target ketahanan 8+ jam umumnya memerlukan notes dasar ambery/woody yang lebih berat.',
      calibrationCapNote: '(Batas kalibrasi maks 96%)',
      runnersUpCount: '{0} wewangian dengan skor kecocokan tinggi',
      radarCaption: 'Campuran keluarga dari parfum yang ditampilkan di atas, dihitung dari hasil Finder saat ini.',
      loadingRadar: 'Memuat visualisasi radar…',
      pyramidTopShort: 'Top:',
      pyramidHeartShort: 'Heart:',
      pyramidBaseShort: 'Base:',
    },
    tryItFirstView: {
      kicker: 'TRY IT FIRST',
      title: 'Coba Dulu Sebelum Memutuskan',
      subtitle: 'Daftarkan minatmu untuk decant 5 ml atau 10 ml dari parfum katalog. Konfirmasi lewat email diperlukan agar minatmu dihitung.',
      pillar1Title: 'Daftar Minat',
      pillar1Body: 'Pilih parfum dan ukuran decant yang kamu minati.',
      pillar2Title: 'Konfirmasi Email',
      pillar2Body: 'Klik tautan konfirmasi di email kamu agar minatmu dihitung.',
      pillar3Title: 'Kabar Saat Batch Dibuka',
      pillar3Body: 'Kami memberi kabar lewat kontak yang kamu daftarkan saat batch dibuka.',
      notesLabel: 'Aroma utama:',
      priceNote: 'Harga diumumkan saat peluncuran.',
      detailButton: 'Lihat Detail',
      tabListLabel: 'Kategori Try It First',
      tabFeed: 'Feed',
      tabInStock: 'In Stock',
      tabUpcoming: 'Upcoming',
      searchPlaceholder: 'Cari decant, brand, atau notes…',
      filterListLabel: 'Filter status decant',
      // Fase N9 (U-14): label filter kini Indonesia (dulu chip EN).
      filterAll: 'Semua Decant',
      filterInStock: 'Tersedia',
      filterUpcoming: 'Segera Hadir',
      dummyBadge: 'Dummy',
      sizeLabel: 'Decant {0} ml',
      buyButton: 'Buy',
      preOrderButton: 'Pre-Order',
      dummyBuyNotice: 'Ini kartu dummy preview — checkout decant belum tersedia, jadi tidak ada pembelian, pesanan, atau stok yang dibuat dari tombol ini.',
      dummyPreOrderNotice: 'Ini kartu dummy preview — pre-order decant belum tersedia, jadi tidak ada pesanan atau antrean yang dibuat dari tombol ini.',
      decantCount: '{0} decant dummy ditampilkan',
      emptyResult: 'Tidak ada decant dummy yang cocok dengan pencarian atau filter ini.',
      // Fase N9: judul + CTA harfiah dari rencana ("Hapus filter").
      emptyResultTitle: 'Tidak ada decant yang cocok.',
      emptyResultCta: 'Hapus filter',
      clearLabel: 'Hapus',
      // Fase N9 (P4): segmen ukuran + keranjang decant (pernyataan niat).
      addToCart: 'Masukkan ke Keranjang',
      cartButton: 'Keranjang',
      cartButtonAria: 'Buka Keranjang decant',
      cartCountAria: '{0} decant di Keranjang',
      quantitySheetTitle: 'Jumlah — {0}',
      quantitySheetSubtitle: 'Pilih jumlah decant. Keranjang ini pernyataan niat — bukan pesanan.',
      quantityLabel: 'Jumlah',
      removeFromCart: 'Hapus',
      doneButton: 'Selesai',
      inCartLabel: 'Di Keranjang',
    },
    // Fase N9 (P4): layar Keranjang decant.
    decantCartView: {
      title: 'Keranjang',
      subtitle: 'Decant yang kamu tandai. Harga diumumkan saat peluncuran — keranjang ini pernyataan niat, bukan pesanan.',
      backLabel: 'Kembali',
      backToTryItFirst: 'Kembali ke Coba Dulu',
      emptyTitle: 'Keranjang masih kosong.',
      emptyBody: 'Belum ada decant yang kamu tandai. Jelajahi Coba Dulu dan masukkan decant ke Keranjang.',
      exploreTryItFirst: 'Jelajahi Coba Dulu',
      priceNote: 'Harga diumumkan saat peluncuran.',
      intentNote: 'Keranjang ini pernyataan niat — bukan pesanan. Tidak ada checkout, pembayaran, atau total di sini.',
      sizeLabel: 'Decant {0} ml',
      quantityLabel: 'Jumlah: {0}',
      removeLabel: 'Hapus dari Keranjang',
    },
    bagView: {
      title: 'Bag',
      subtitle: 'Botol full-size yang kamu pilih. Harga sudah termasuk pajak.',
      backLabel: 'Kembali',
      backToCatalog: 'Kembali ke Katalog',
      emptyTitle: 'Keranjangmu kosong.',
      emptyBody: 'Belum ada botol full-size di Bag. Jelajahi Katalog dan masukkan parfum ke Bag.',
      exploreCatalog: 'Jelajahi Katalog',
      sizeLabel: '{0} ml',
      quantityLabel: 'Jumlah: {0}',
      removeLabel: 'Hapus dari Bag',
      promoTitle: 'Punya Kode Promo?',
      promoPlaceholder: 'Masukkan kode promo',
      promoApply: 'Pakai',
      promoApplied: 'Kode {0} dipakai.',
      promoNotFound: 'Kode tidak ditemukan.',
      promoRemove: 'Hapus kode',
      deliveryTitle: 'Pengiriman',
      deliveryNotSet: 'Atur pengiriman',
      deliveryEstimate: 'Perkiraan {0}–{1} hari kerja',
      subtotalLabel: 'Subtotal',
      deliveryLabel: 'Ongkir',
      deliveryPending: 'Akan dihitung',
      taxIncludedLabel: 'Pajak (termasuk)',
      taxIncludedNote: 'Harga sudah termasuk pajak.',
      totalLabel: 'Total',
      totalPendingNote: 'Total akhir muncul setelah ongkir dihitung.',
      checkoutButton: 'Checkout',
      doneButton: 'Selesai',
    },
    checkoutView: {
      title: 'Checkout',
      backToBag: 'Kembali ke Bag',
      signInRequired: 'Masuk dulu untuk checkout.',
      signInRequiredBody: 'Pesanan terikat ke akunmu, jadi checkout butuh akun. Isi Bag tetap tersimpan di perangkat ini.',
      signInButton: 'Masuk Akun',
      addressTitle: 'Alamat pengiriman',
      recipientName: 'Nama penerima',
      recipientNamePlaceholder: 'Nama lengkap penerima',
      phone: 'No. telepon',
      phonePlaceholder: '08xxxxxxxxxx',
      address: 'Alamat lengkap',
      addressPlaceholder: 'Jalan, nomor rumah, RT/RW, kelurahan',
      city: 'Kota',
      cityPlaceholder: 'Kota / Kabupaten',
      postalCode: 'Kode pos',
      postalCodePlaceholder: '5 digit angka',
      courierTitle: 'Kurir',
      courierJne: 'JNE',
      courierJnt: 'J&T',
      methodTitle: 'Layanan pengiriman',
      methodStandard: 'Standard',
      methodExpress: 'Express',
      estimateLabel: 'Perkiraan {0}–{1} hari kerja',
      paymentTitle: 'Pembayaran',
      paymentMethodsNote: 'QRIS, virtual account bank, e-wallet, dan kartu — diproses aman lewat Midtrans.',
      paymentNotActive: 'Pembayaran via Midtrans belum diaktifkan',
      paymentNotActiveBody: 'Kami belum membuka pembayaran. Pesanan belum dibuat dan tidak ada tagihan — coba lagi setelah pembayaran diaktifkan.',
      shippingNotActive: 'Ongkir belum dapat dihitung',
      shippingNotActiveBody: 'Tarif ongkir live belum terhubung. Kami tidak menebak ongkir — checkout dibuka setelah tarif tersedia.',
      promoTitle: 'Kode Promo',
      promoPlaceholder: 'Masukkan kode promo',
      promoApply: 'Pakai',
      promoApplied: 'Kode {0} dipakai.',
      promoNotFound: 'Kode tidak ditemukan.',
      summaryTitle: 'Ringkasan',
      subtotalLabel: 'Subtotal',
      discountLabel: 'Diskon',
      deliveryLabel: 'Ongkir',
      deliveryPending: 'Akan dihitung',
      taxIncludedLabel: 'Pajak (termasuk)',
      totalLabel: 'Total',
      billingTitle: 'Alamat penagihan',
      billingSameAsShipping: 'Sama dengan alamat pengiriman',
      submitButton: 'Kirim Pembayaran',
      submitting: 'Memproses…',
      paymentPending: 'Pembayaranmu masih tertunda. Pesanan tersimpan sebagai Baru — lanjutkan pembayaran dari layar Pesanan.',
      paymentFailed: 'Pembayaran gagal. Pesanan tersimpan sebagai Baru — coba lagi dari layar Pesanan.',
      paymentClosed: 'Pembayaran ditutup sebelum selesai. Pesanan tersimpan sebagai Baru — lanjutkan dari layar Pesanan.',
      orderFailed: 'Pesanan gagal dibuat. Coba lagi.',
      successTitle: 'Terima Kasih atas Pesananmu',
      successBody: 'Pembayaranmu diterima. Kami akan menghubungimu bila ada perubahan status pesanan.',
      orderNumberLabel: 'No. pesanan',
      confirmationEmailNote: 'Konfirmasi pesanan dikirim ke {0}.',
      viewOrders: 'Lihat atau Kelola Pesanan',
      saveReceipt: 'Simpan Struk',
      returnPolicyNote: 'Retur hanya untuk barang rusak/salah, 7 hari sejak diterima.',
      fieldRequired: 'Lengkapi field yang ditandai.',
    },
    // Fase N13 (P11): berbagi cerita opt-in — sheet + kartu Jurnal.
    shareStory: {
      shareButton: 'Bagikan cerita ini',
      sharedBadge: 'Dibagikan',
      copyLink: 'Salin tautan',
      linkCopied: 'Tautan disalin.',
      linkCopyFailed: 'Tautan gagal disalin. Coba lagi.',
      stopSharing: 'Berhenti bagikan',
      stopSharingTitle: 'Berhenti bagikan cerita ini?',
      stopSharingBody: 'Tautan yang sudah dibagikan akan langsung mati — siapa pun yang membukanya tidak bisa lagi membaca cerita ini.',
      stopSharingConfirm: 'Berhenti bagikan',
      cancel: 'Batalkan',
      shared: 'Cerita dibagikan.',
      shareFailed: 'Cerita gagal dibagikan. Coba lagi.',
      stopShared: 'Cerita tidak lagi dibagikan.',
      stopFailed: 'Gagal berhenti bagikan. Coba lagi.',
      sheetTitle: 'Bagikan cerita ini',
      sheetIntro: 'Siapa pun yang punya tautan bisa membaca cerita ini — tanpa akun. Tautan bisa diteruskan siapa saja; kami tidak tahu siapa yang membukanya.',
      sheetShowsLabel: 'Yang dibagikan:',
      sheetNameShown: 'Namamu tampil: {0}',
      sheetNameHidden: 'Namamu tidak tampil (visibilitas Privat).',
      sheetJournalNote: 'Jurnalmu yang lain tetap privat — hanya cerita ini yang dibagikan.',
      shareAction: 'Bagikan',
      sharing: 'Membagikan…',
    },
    // Fase N13 (P11): halaman publik /s/<token>.
    sharedStoryView: {
      kicker: 'Cerita yang dibagikan',
      byAnonymous: 'Seseorang',
      byAuthor: 'oleh {0}',
      honestyNote: 'Cerita ini dibagikan oleh pemiliknya. Ini kata-kata pemilik cerita, bukan rekomendasi atau dukungan Senstoria.',
      reportButton: 'Laporkan cerita ini',
      reportConfirmTitle: 'Laporkan cerita ini?',
      reportConfirmBody: 'Laporanmu membantu kami meninjau cerita ini. Tautan tetap aktif sampai admin meninjaunya.',
      reportConfirm: 'Laporkan',
      reportReceived: 'Laporan diterima. Terima kasih.',
      reportFailed: 'Laporan gagal dikirim. Coba lagi.',
      backHome: 'Kembali ke senstoria.app',
      notFoundTitle: 'Cerita ini tidak ditemukan',
      notFoundBody: 'Tautan mungkin salah ketik, atau cerita ini belum pernah dibagikan.',
      revokedTitle: 'Tautan ini sudah tidak aktif',
      revokedBody: 'Pemilik cerita sudah berhenti membagikannya.',
      loadErrorTitle: 'Cerita gagal dimuat',
      loadErrorBody: 'Periksa koneksimu lalu coba lagi.',
      loading: 'Memuat cerita…',
    },
    finderQuiz: {
      steps: [
        {
          "kicker": "Dimensi 1: Notes & Family (Bobot 25 Poin)",
          "options": [
            {
              "id": "Woody",
              "label": "Woody (Kayu & Hutan)",
              "desc": "Cendana, cedarwood, vetiver hangat, tenang & berwibawa."
            },
            {
              "id": "Fresh",
              "label": "Fresh / Citrus & Aquatic",
              "desc": "Bergamot, jeruk segar, udara laut, bersih & berenergi."
            },
            {
              "id": "Floral",
              "label": "Floral (Kelopak Bunga)",
              "desc": "Mawar, melati, peony, anggun, romantis & ramah."
            },
            {
              "id": "Amber",
              "label": "Amber Rempah",
              "desc": "Resin ambery, kapulaga, kayu manis, hangat & eksotis."
            },
            {
              "id": "Aromatic",
              "label": "Aromatic & Herbal",
              "desc": "Lavender, sage, mint, teh hijau, sejuk & menenangkan."
            },
            {
              "id": "not_sure",
              "label": "Tidak Yakin / Bebas",
              "desc": "Rekomendasikan aroma terbaik tanpa batasan keluarga."
            }
          ]
        },
        {
          "kicker": "Dimensi 2: Iklim Tropis (Bobot 20 Poin)",
          "options": [
            {
              "id": "outdoor_hot",
              "label": "Outdoor / Siang Hari Panas Tropis",
              "desc": "Formula tahan keringat yang tidak memicu pusing di tengah terik matahari."
            },
            {
              "id": "indoor_ac",
              "label": "Ruangan Ber-AC Sepanjang Hari (Kantor / Kampus)",
              "desc": "Suhu stabil dan sejuk, nyaman untuk aroma berjejak sedang yang sopan."
            },
            {
              "id": "evening_cool",
              "label": "Malam Hari / Acara Kencan & Cuaca Dingin",
              "desc": "Cocok untuk aroma yang lebih manis, dalam, hangat, dan berjejak kuat."
            },
            {
              "id": "flexible",
              "label": "Fleksibel / Serbaguna Segala Situasi",
              "desc": "Aroma adaptif yang bertransisi mulus dari pagi kantor hingga santai malam."
            }
          ]
        },
        {
          "kicker": "Dimensi 3: Acara & Momen (Bobot 20 Poin)",
          "options": [
            {
              "id": "daily_office",
              "label": "Ruang Kerja / Kantor & Kampus Harian",
              "desc": "Rapi, sopan, bersih, dan tidak menginvasi ruang pribadi rekan kerja."
            },
            {
              "id": "casual_dating",
              "label": "Kencan, Hangout Santai & Sore/Malam",
              "desc": "Aroma memikat, intim, ramah, dan memancarkan daya tarik magnetis."
            },
            {
              "id": "formal_evening",
              "label": "Pesta, Gala & Momen Khusus Formal",
              "desc": "Konsentrasi kaya, berkarakter tegas, dan memancarkan wibawa elegan."
            },
            {
              "id": "outdoor_sport",
              "label": "Olahraga & Aktivitas Luar Ruangan Aktif",
              "desc": "Aroma berenergi segar yang tetap bersih saat bercampur dengan keringat."
            },
            {
              "id": "flexible",
              "label": "Fleksibel / Serbaguna Segala Momen",
              "desc": "Tanpa data pembatas, cari wewangian yang adaptif di berbagai situasi."
            }
          ]
        },
        {
          "kicker": "Dimensi 4: Ketahanan Kulit (Bobot 15 Poin)",
          "options": [
            {
              "id": "light",
              "label": "3–5 Jam (Ringan & Cepat Berganti)",
              "desc": "Cocok untuk olahraga atau santai tanpa mengikat aromanya seharian."
            },
            {
              "id": "moderate",
              "label": "6–8 Jam (Standar Jam Kerja Seharian)",
              "desc": "Cukup disemprot pagi hari dan tetap tercium hingga sore pulang kantor."
            },
            {
              "id": "long",
              "label": "8–12+ Jam (Daya Tahan Ekstra Panjang)",
              "desc": "Konsentrasi pekat yang bertahan hingga malam bahkan setelah mandi."
            },
            {
              "id": "not_sure",
              "label": "Tidak Yakin / Fleksibel",
              "desc": "Fokus pada keindahan aroma, saya bersedia semprot ulang jika perlu."
            }
          ]
        },
        {
          "kicker": "Dimensi 5: Ekspresi Gender (Bobot 10 Poin)",
          "options": [
            {
              "id": "unisex",
              "label": "Netral / Unisex (Aroma Universal)",
              "desc": "Keseimbangan modern tanpa sekat gender, luwes dipakai oleh siapa saja."
            },
            {
              "id": "masculine",
              "label": "Maskulin (Aroma Tegas, Segar Kayu atau Rempah)",
              "desc": "Didominasi nuansa kayu, vetiver, citrus tajam, atau aromatic berwibawa."
            },
            {
              "id": "feminine",
              "label": "Feminin (Aroma Manis, Bunga Anggun atau Buah)",
              "desc": "Didominasi kelopak mawar, melati, buah manis segar, atau vanilla lembut."
            },
            {
              "id": "any",
              "label": "Bebas / Tanpa Batasan Gender",
              "desc": "Fokus pada keindahan komposisi aroma tanpa membatasi label gender."
            }
          ]
        },
        {
          "kicker": "Dimensi 6: Kesesuaian Anggaran (Bobot 10 Poin)",
          "options": [
            {
              "id": "budget",
              "label": "Terjangkau (< Rp 250.000)",
              "desc": "Pilihan hemat bernilai tinggi untuk pemakaian harian santai."
            },
            {
              "id": "mid",
              "label": "Menengah (Rp 250.000 – Rp 600.000)",
              "desc": "Titik temu terpopuler kualitas artisanal lokal dan desainer entry-level."
            },
            {
              "id": "premium",
              "label": "Premium / Niche (> Rp 600.000)",
              "desc": "Bahan baku berkualitas langka, artisan independen, dan desainer mewah."
            },
            {
              "id": "flexible",
              "label": "Fleksibel / Segala Rentang Harga",
              "desc": "Rekomendasikan apa pun yang cocok dengan hidung dan selera saya."
            }
          ]
        },
        {
          "kicker": "Pantangan & Penalti Scoring (-20 Poin)",
          "options": [
            {
              "id": "overly_sweet",
              "label": "Terlalu Manis / Enék",
              "desc": "Hindari aroma karamel atau gula tebal yang membuat pusing di cuaca panas."
            },
            {
              "id": "heavy_smoke_oud",
              "label": "Asap Pekat / Dupa & Oud Berat",
              "desc": "Hindari aroma kayu bakar pekat, resin dupa berat, atau aroma gelap menyengat."
            },
            {
              "id": "sharp_white_floral",
              "label": "Bunga Putih Tajam (Tuberose / Melati Kuat)",
              "desc": "Hindari aroma sedap malam atau melati yang terlalu tajam di hidung."
            },
            {
              "id": "none",
              "label": "Tidak Ada Pantangan (Saya Terbuka Mencoba Semua)",
              "desc": "Tidak ada penalti, eksplorasi penuh seluruh spektrum wewangian."
            }
          ]
        }
      ]
    },

    diaryOptions: {
      "moods": [
        {
          "value": "Percaya Diri",
          "label": "Percaya Diri"
        },
        {
          "value": "Santai & Tenang",
          "label": "Santai & Tenang"
        },
        {
          "value": "Romantis",
          "label": "Romantis"
        },
        {
          "value": "Fokus & Produktif",
          "label": "Fokus & Produktif"
        },
        {
          "value": "Segar & Berenergi",
          "label": "Segar & Berenergi"
        },
        {
          "value": "Mewah & Elegan",
          "label": "Mewah & Elegan"
        },
        {
          "value": "Nostalgia",
          "label": "Nostalgia"
        }
      ],
      "occasions": [
        {
          "value": "Kantor / Kerja",
          "label": "Kantor / Kerja"
        },
        {
          "value": "Kencan Romantis",
          "label": "Kencan Romantis"
        },
        {
          "value": "Nongkrong Santai / Kafe",
          "label": "Nongkrong Santai / Kafe"
        },
        {
          "value": "Acara Formal / Resepsi",
          "label": "Acara Formal / Resepsi"
        },
        {
          "value": "Olahraga / Outdoor",
          "label": "Olahraga / Outdoor"
        },
        {
          "value": "Malam Hari / Pesta",
          "label": "Malam Hari / Pesta"
        },
        {
          "value": "Istirahat di Rumah",
          "label": "Istirahat di Rumah"
        }
      ],
      "weathers": [
        {
          "value": "Panas Terik Khatulistiwa",
          "label": "Panas Terik Khatulistiwa"
        },
        {
          "value": "Ruang Ber-AC Seharian",
          "label": "Ruang Ber-AC Seharian"
        },
        {
          "value": "Hujan Sejuk Sore Hari",
          "label": "Hujan Sejuk Sore Hari"
        },
        {
          "value": "Lembap Tropis Hangat",
          "label": "Lembap Tropis Hangat"
        },
        {
          "value": "Malam Angin Semilir",
          "label": "Malam Angin Semilir"
        }
      ],
      "sprayCounts": [
        {
          "count": 1,
          "label": "1–2 (Ringan)"
        },
        {
          "count": 3,
          "label": "3–4 (Standar)"
        },
        {
          "count": 5,
          "label": "5+ (Penuh)"
        }
      ]
    },
    logWearOptions: {
      "occasions": [
        {
          "value": "Kantor / Kerja",
          "label": "Kantor / Kerja"
        },
        {
          "value": "Kencan Santai",
          "label": "Kencan Santai"
        },
        {
          "value": "Formal / Acara",
          "label": "Formal / Acara"
        },
        {
          "value": "Olahraga / Aktif",
          "label": "Olahraga / Aktif"
        },
        {
          "value": "Santai di Rumah",
          "label": "Santai di Rumah"
        },
        {
          "value": "Pesta / Malam",
          "label": "Pesta / Malam"
        }
      ],
      "moods": [
        {
          "value": "Percaya Diri",
          "label": "Percaya Diri"
        },
        {
          "value": "Tenang & Nyaman",
          "label": "Tenang & Nyaman"
        },
        {
          "value": "Segar & Berenergi",
          "label": "Segar & Berenergi"
        },
        {
          "value": "Misterius & Elegan",
          "label": "Misterius & Elegan"
        },
        {
          "value": "Hangat & Nostalgia",
          "label": "Hangat & Nostalgia"
        }
      ],
      "weathers": [
        {
          "value": "Panas Terik Tropis",
          "label": "Panas Terik Tropis"
        },
        {
          "value": "Hujan Lembap",
          "label": "Hujan Lembap"
        },
        {
          "value": "Ruang Ber-AC",
          "label": "Ruang Ber-AC"
        },
        {
          "value": "Malam Sejuk",
          "label": "Malam Sejuk"
        }
      ]
    },
    reviewOptions: {
      "longevityBands": [
        {
          "value": "1–3 Jam (Sangat Singkat)",
          "label": "1–3 Jam (Sangat Singkat)"
        },
        {
          "value": "4–6 Jam (Moderat)",
          "label": "4–6 Jam (Moderat)"
        },
        {
          "value": "7–9 Jam (Tahan Lama)",
          "label": "7–9 Jam (Tahan Lama)"
        },
        {
          "value": "10+ Jam (Sangat Tahan Lama)",
          "label": "10+ Jam (Sangat Tahan Lama)"
        }
      ],
      "sillage": [
        {
          "value": "intimate",
          "label": "Intim (Kulit Saja)",
          "desc": "Hanya tercium dalam jarak sangat dekat"
        },
        {
          "value": "moderate",
          "label": "Moderat (Jarak Lengan)",
          "desc": "Tercium oleh orang di sekitarmu tanpa mengganggu"
        },
        {
          "value": "strong",
          "label": "Kuat (Radius Ruangan)",
          "desc": "Meninggalkan jejak aroma yang jelas di ruangan"
        }
      ],
      "repurchase": [
        {
          "value": "yes_definitely",
          "label": "Pasti Beli Lagi"
        },
        {
          "value": "maybe",
          "label": "Mungkin / Perlu Pertimbangan"
        },
        {
          "value": "never",
          "label": "Tidak Akan Beli Lagi"
        }
      ]
    },
},
  en: {
    appName: 'SENSTORIA',
    tagline: 'Personal Fragrance Library & Scent Discovery',
    sampleDataBadge: 'Sample data',
    sampleDataNotice: 'Sample data for initial preview, awaiting verified curator review',
    nav: {
      home: 'Home',
      library: 'Library',
      catalog: 'Catalog',
      discover: 'Discover',
      tryItFirst: 'Try it First',
      profile: 'Profile',
      bag: 'Bag',
      scentFinder: 'Finder',
      compare: 'Compare',
      signIn: 'Sign In',
      signOut: 'Sign Out',
      register: 'Register',
      admin: 'Admin'
    },
    home: {
      heroKicker: 'Personal Scent Library',
      heroTitle: 'Find perfumes that truly fit your taste.',
      heroSubtitle: 'Catalogue what you own, discover your scent DNA, and receive honest recommendations without marketing exaggeration or blind-buy regret.',
      startFinder: 'Start Scent Finder',
      openLibrary: 'Open My Library',
      quickLog: 'Log Wear',
      addFirstBottle: 'Add your first bottle',
      openLibraryButton: 'Open Library',
      quickAdd: 'Add Bottle',
      quickFinder: 'Scent Finder',
      quickCatalog: 'Catalog',
      glanceTitle: 'Collection Glance',
      glanceTruth: 'Single Source of Truth',
      whatsNewTitle: "What's New",
      todayTitle: 'Today',
      todayStatusNotLogged: 'Not logged yet today',
      todayStatusLogged: 'Logged today',
      todayExample: 'EXAMPLE',
      curatorTitle: "Curator's Pick",
      curatorEmpty: "No curator's pick yet. Get a scent recommendation based on your taste.",
      whatsNewCount: 'Showing {0} of {1} fragrances',
      currentlyWearingLabel: 'Currently Wearing',
      wishlistLabel: 'Wishlist',
      wearsLabel: 'Logged Wears',
      scentDnaTitle: 'Primary Scent DNA',
      scentDnaCalculated: 'Calculated deterministically from your collection bottles',
      logTodayTitle: "Log Today's Wear",
      logTodaySubtitle: '1-tap wear logging. Bottle volume automatically decrements by 0.5 ml with 8-second undo.',
      bottlesInRotation: 'bottles in rotation',
      logWearAction: 'Log Wear (+1)',
      repurchaseAction: 'Repurchase on Shopee',
      lowBottleAlert: 'Low Bottle',
      remainingText: 'remaining',
      lowBottleBannerSingle: '{name} is running low ({pct}% left)',
      lowBottleBannerGrouped: '{count} bottles are running low',
      buyAgain: 'Buy again',
      markAsFinished: 'Mark as finished'
    },
    emptyStates: {
      libraryWearingTitle: 'No bottles in rotation',
      libraryWearingBody: "Bottles you're wearing now live here — what's left is tracked, and you'll be nudged when one runs low.",
      libraryWearingCta: 'Find a Perfume',
      libraryWishlistCta: 'Browse Catalog',
      libraryFavoritesTitle: 'No favorites yet',
      libraryFavoritesBody: 'Tap the heart on bottles you love, so your favorites are easy to find again.',
      libraryFavoritesCta: 'Explore Collection',
      libraryMemoriesTitle: 'No finished bottles',
      libraryMemoriesBody: 'Every finished bottle is kept here as an archive — with how many times you wore it.',
      libraryMemoriesCta: 'View Catalog',
      libraryDnaProgress: '{0} of 3 fragrances',
      diaryTitle: 'Your Scent Diary is empty',
      diaryBody: 'Track daily wears or write deeper olfactory memories. Both shape your scent journey.',
      diaryCtaLog: 'Log a wear',
      diaryCtaStory: 'Write a Scent Story',
      compareTitle: 'Compare perfumes',
      compareBody: 'Pick up to 3 perfumes to compare.',
      compareCta: 'Find a Perfume'
    },
    diary: {
      title: 'Scent Diary & Memory Vault',
      kicker: 'Scent Diary & Stories',
      subtitle: 'Log your daily wear habits, capture evocative scent memories, and share honest multi-criteria fragrance reviews.',
      tabWearLogs: 'Wear Logs',
      tabScentStories: 'Scent Stories & Memories',
      tabReviews: 'Community Reviews',
      statsWears: 'Total Logged Wears',
      statsCompliments: 'Compliments Received',
      statsStreak: 'Day Streak',
      statsStories: 'Memories Penned',
      quickLogTitle: "Log Today's Wear",
      selectBottle: 'Select Bottle Worn',
      spraysLabel: 'Sprays Intensity',
      moodLabel: 'Mood Tag',
      occasionLabel: 'Occasion / Setting',
      weatherLabel: 'Weather / Climate',
      complimentCheckbox: 'Received a compliment today (+1)',
      quickLogAction: 'Save to Scent Diary (-0.5ml)',
      emptyWears: 'No wear logs recorded yet. Tap "Log Wear" on any bottle or use the quick logger above.',
      newStoryButton: 'Pen New Scent Story',
      draftAutoSaved: 'Draft autosaved to your device',
      storyTitlePlaceholder: 'e.g. Rainy Afternoon in Kemang & Damp Cedar',
      storyBodyPlaceholder: 'Narrate the emotion, place, or memory intertwined with this scent...',
      publishStoryAction: 'Publish Scent Story',
      saveDraftAction: 'Save as Draft',
      writeReviewButton: 'Write Fragrance Review',
      filterByPerfume: 'Filter by perfume'
    },
    library: {
      title: 'Fragrance Collection & Archive',
      kicker: 'Digital Shelf',
      valueLabel: 'Estimated collection value',
      tabCurrentlyWearing: 'Currently Wearing',
      tabWishlist: 'Wishlist',
      tabFavorite: 'Favorite',
      tabMemories: 'Scent Archive',
      emptyCurrentlyWearing: 'Your shelf is empty. Add a perfume you are wearing right now.',
      emptyWishlist: 'Nothing on your Wishlist yet. Tap the heart to bookmark perfumes.',
      emptyFavorite: 'No favorites marked yet.',
      emptyMemories: 'Finished bottles rest here as lasting scent memories.',
      addBottle: 'Add New Bottle',
      searchCatalog: 'Search catalog database...',
      addCustomManual: 'Add custom perfume (private)',
      logWear: 'Log Wear',
      viewSpecs: 'View Specs'
    },
    product: {
      brandClaimsTitle: 'Brand Claims',
      wearersVsClaims: 'What Real Wearers Say vs Brand Claims',
      notesPyramid: 'Notes Pyramid',
      topNotes: 'Top Notes',
      heartNotes: 'Heart Notes',
      baseNotes: 'Base Notes',
      longevity: 'Longevity',
      sillage: 'Sillage / Projection',
      climate: 'Climate Fit',
      referencePrice: 'Reference Price',
      buyOfficialShopee: 'Buy on Shopee Mall',
      buyOfficialTokopedia: 'Buy on Tokopedia',
      affiliateDisclosure: 'We may earn a commission if you purchase through these links. It never changes your Match Score or recommendation ranking.',
      hampirHabis: 'Almost empty'
    },
    finder: {
      stepOf: 'Question {current} of {total}',
      climateQuestion: 'In what climate or environment will you wear this perfume most often?',
      climateExplanation: 'Tropical climate and humidity directly govern fragrance evaporation and longevity.',
      back: 'Back',
      skip: 'Skip',
      continue: 'Continue',
      notSure: 'Not sure / Flexible',
      matchScore: 'Match Score',
      whyItFits: 'Why it fits',
      possibleMismatch: 'Possible mismatch'
    },
    compare: {
      title: 'Compare Fragrance Profiles',
      subtitle: 'Side-by-side comparison for up to 3 perfumes',
      slotsFilled: '{count} of 3 slots filled',
      attribute: 'Attribute',
      originTier: 'Origin & Tier',
      concentration: 'Concentration',
      family: 'Olfactive Family',
      matchScore: 'Match Score',
      skinLongevity: 'Skin Longevity',
      estimatedPrice: 'Estimated Price',
      buyAction: 'Purchase Options'
    },
    toast: {
      loggedWear: 'Logged for today',
      undo: 'Undo',
      saved: 'Saved securely'
    },
    install: {
      title: 'Install Senstoria on your phone',
      body: 'Open it like an app — no browser bar, straight to your library.',
      installButton: 'Install app',
      later: 'Later',
      iosTitle: 'Add Senstoria to your Home Screen',
      iosBody: 'Tap Share, then choose "Add to Home Screen".',
      closeLabel: 'Dismiss install prompt'
    },
    footer: {
      about: 'About Senstoria',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      affiliateDisclosure: 'Affiliate Disclosure',
      contact: 'Contact Us',
      integrityStatement: 'Senstoria is an independent fragrance platform. Match Scores are calculated deterministically from your taste profile. We never accept commission to boost ratings.'
    },
  
    common: {
      loading: 'Loading…',
      priceCheckedOn: 'Official price checked {0}',
      coldStartBanner: 'Answer the Finder quiz to see this perfume\'s match % for your taste.',
      matchPercent: '{0}% match',
      finderButton: 'Finder',
      finderButtonAria: 'Open the Finder quiz',
      closeDialog: 'Close dialog',
    },
    app: {
      gagalMemuatDatamuDariServerPeriksaKo: "Could not load your data from the server. Check your connection and reload the page.",
      gagalMenyimpanPerubahanCobaLagi: "Could not save your change. Check your connection and try again.",
      cobaLagi: "Try again",
      hapusBotolJudul: "Remove this bottle from your library?",
      hapusBotolIsi: "The bottle will be hidden from your library. You can undo within 8 seconds.",
      hapusBotolIsiNama: "Bottle “{0}” will be hidden from your library. You can undo within 8 seconds.",
      hapusBotolYa: "Yes, remove",
      hapusBotolBatal: "Cancel",
      skipToContent: 'Skip to main content',
      n0Tersisa: "{0}% remaining",
      dibatalkan0Tersisa: "Undone. {0}% remaining",
      tambahRincian: "Add details",
      botolDitandaiSelesaiDanDipindahkanKe: "Bottle marked as finished and moved to Memories.",
      catatanSemprotDihapus: "Wear log removed",
      ceritaAromaBerhasilDipublikasikanKeLi: "Scent story published!",
      draftCeritaTersimpan: "Story draft saved",
      ceritaBerhasilDihapus: "Story deleted",
      ulasanDiterimaMenungguModerasi: "Your multi-criteria review was received and awaits moderation. New reviews appear publicly after approval.",
      parfumDihapusDariKomparasi: "Perfume removed from comparison",
      maksimal3ParfumDapatDibandingkanSecar: "You can compare up to 3 perfumes. Remove one to add another.",
      dihapusDariWishlist: "Removed from Wishlist",
      ditambahkanKeWishlist: "Added to Wishlist",
      pesananSampel0BerhasilDibuatSimulasi: "Sample order #{0} placed (Simulation)!",
      parfum0BerhasilDitambahkanKeKatalog: "Perfume \"{0}\" added to catalog!",
      parfum0BerhasilDiperbarui: "Perfume \"{0}\" updated!",
      parfumBerhasilDihapusDariKatalog: "Perfume removed from catalog",
      ulasanDisetujuiDanKiniTampilPublik: "Review approved and published!",
      ulasanDitangguhkan: "Review rejected",
      ulasanDihapus: "Review deleted",
      botolBaruBerhasilDisimpanKeLemarimu: "New bottle added to your Library",
      botolBerhasilDiperbarui: "Bottle updated",
      botolDihapusDariLemari: "Bottle removed from library",
      masukkanEmailKamu: "Please enter your email",
      berhasilMasukAkun: "Signed in successfully",
      akunDibuatPeriksaEmailUntukLinkVerif: "Account created. Check your email for the verification link before signing in.",
      masukkanEmailKamuDuluLaluTekanLupaK: "Enter your email first, then press Forgot password.",
      linkAturUlangKataSandiTelahDikirimK: "A password reset link has been sent to your email.",
      textFffef2Underline: "text-ondark hover:text-paper",
      english: "Bahasa Indonesia",
      id: "EN",
      idEn: "EN | ID",
      modeDemoKamuSedangMelihatDataContoh: "Demo Mode: you are viewing labelled sample data. This is not your collection.",
      keluarDariDemo: "Exit Demo",
      kamuBelumMasukKoleksimuMasihKosongBu: "You are not signed in. Your collection is empty — create an account to keep it on all your devices.",
      lihatContohDenganDataDemo: "View a demo with sample data",
      daftarAkun: "Sign Up",
      backendBelumTerhubungMasukDanDaftarA: "The backend is not connected yet. Sign-in and sign-up are unavailable.",
      mulaiScentFinder: "Take the Scent Finder",
      jelajahi0KatalogParfum: "Explore {0} Perfume Catalog",
      bukaPustakaSaya: "Open My Library",
      idId: "en-US",
      memoriAromaPadaHariIni: "SCENT STORY · ON THIS DAY",
      bacaDiBukuHarian: "Read in Scent Diary →",
      rotasiHarian: "Daily rotation",
      mulaiPerjalananOlfaktif: "Getting started",
      n3LangkahMemulaiSenstoria: "3 Steps to Begin Senstoria",
      bangunLemariAromaPersonalDanTemukanW: "Build your fragrance wardrobe and uncover your true olfactory signature.",
      n1TemukanSignatureScentLewatScentFind: "1. Discover Signature Scent via Finder",
      ketahuiProfilPiramidaAromaDanPreferen: "Uncover your aroma notes profile and unique preferences",
      mulaiScentFinder2: "Start Scent Finder",
      n2TambahkanBotolPertamaKeLemari: "2. Add Your First Bottle to Shelf",
      koleksiDariKatalogKurasiAtauBotolCus: "Curated catalog fragrance or bespoke bottle",
      bukaPustaka: "Open Library",
      n3CatatSemprotanPertamamuDiBukuHarian: "3. Log Your First Wear in Diary",
      simpanSuasanaHatiCuacaDanKenanganAro: "Record mood, weather, and olfactory memory",
      bukaBukuHarian: "Open Scent Diary",
      rincianSemprotSuasanaCuaca: "+ Wear Details (Mood/Weather)",
      halamanIniHanyaUntukAdmin: "This page is for admins only.",
      kamuTidakMemilikiAksesAdminKembaliKe: "You do not have admin access. Return home to continue.",
      kembaliKeBeranda: "Back to Home",
      ruangKomparasiDikosongkan: "Comparison tray cleared",
      rincian: "Add details",
      lupaKataSandi: "Forgot password?",
      seluruhDataPribadiAndaTelahDimusnahka: "All personal data permanently erased.",
          addedToCompare: "Added to comparison ({1}/3)",
      addedToLibrary: "{0} added to your Library",
      unnamedPerfume: "Fragrance",
      dataRightsTitle: 'Data Rights & Export Center (UU No. 27/2022)',
      homeAria: 'Senstoria — Go to Home',
      languageSwitchTitle: 'Switch Language',
      signOutTitle: 'Sign Out ({0})',
      signOutAria: 'Sign out of account {0}',
      logWearAria: 'Log today’s perfume wear',
      mainNavAria: 'Main App Navigation',
      unknownPerfume: 'Perfume',
      defaultMemberName: 'Senstoria Member',
      storyFallbackTitle: 'Scent',
      switchLanguageAria: 'Switch language to {0}',
      adminPanel: 'Admin Panel',
      dataRightsButton: 'Data Rights (UU PDP)',
      documentTitle: 'Senstoria — Personal Fragrance Library & Discovery',
},
    authErrors: {
      backend_not_configured: 'The backend is not connected yet. Accounts cannot be created or used — please contact the administrator.',
      email_in_use: 'This email is already registered. Try signing in, or reset your password if you forgot it.',
      weak_password: 'Password must be at least 6 characters.',
      invalid_email: 'The email format is invalid.',
      invalid_credential: 'Incorrect email or password.',
      too_many_requests: 'Too many attempts. Wait a moment and try again.',
      unverified: "Your email is not verified yet. Check your inbox for the verification link — and your spam folder. Didn't get it? Request a resend below.",
      terms_required: 'You must accept the Terms & Privacy Policy.',
      generic: 'Something went wrong. Please try again shortly.',
      popup_closed: 'The sign-in window was closed before finishing. Please try again.',
      popup_blocked: 'The browser blocked the sign-in window. Allow pop-ups for this site and try again.',
      provider_not_enabled: 'Sign-in with this provider is not enabled in Firebase yet. Ask the administrator to enable it.',
      account_exists_different: 'This email is already registered with a different sign-in method. Sign in with that method first.',
    },
    admin: {
      exitShop: '← Back to Shop / Home',
      tabAnalytics: '📊 Analytics & Funnel',
      tabCatalog: '📦 Perfume Catalog ({0})',
      tabReviews: '⭐ Review Moderation ({0} Pending)',
      tabFlags: '🚩 Feature Flags',
      funnelTitle: 'Scent Finder Quiz Funnel Drop-off (FIND-01)',
      funnelSubtitle: 'Completion rate for the 7 fragrance personalization quiz questions',
      conversionRate: 'Result Conversion Rate: {0}%',
      funnelQ1: 'Q1 Fragrance Family',
      funnelQ3: 'Q3 Sillage',
      funnelQ5: 'Q5 Brand Origin',
      funnelQ7: 'Q7 Restrictions',
      funnelResult: '6D Recommendation Result',
      funnelStepCount: '{0} users ({1}%)',
      chart1Kicker: 'Community Activity Metrics',
      chart1Title: 'Monthly Perfume Usage Statistics',
      chart1Subtitle: 'Spray rotation volume (wears logged) and monthly active users',
      tooltipSprays: 'Sprays Logged',
      seriesSprays: 'Total Sprays (Wears)',
      seriesUsers: 'Active Users',
      chart2Kicker: 'Platform & Ecosystem Growth',
      chart2Subtitle: 'Growth of bottles stored in wardrobes vs sample decant requests',
      seriesBottles: 'Bottles Stored',
      clicksTitle: 'Shopee / Tokopedia Affiliate Click Log (AFF-02)',
      clicksSubtitle: '302 redirect flow with X-Robots-Tag noindex header and tracking parameter logging',
      refresh: 'Refresh',
      clicksEmpty: 'No affiliate clicks recorded yet. Click a Shopee/Tokopedia buy button in the catalog to test.',
      dataBelumCukup: 'Not enough real data yet to show this section. This section only shows numbers from data actually recorded.',
      clicksFromServer: 'From /go logs recorded on the server.',
      thPerfume: 'Perfume',
      thTime: 'Time',
      catalogTitle: 'Fragrance Catalog Management',
      catalogSubtitle: 'Manage curated perfumes, pyramid notes specifications, and official price references.',
      catalogSearch: 'Search name, brand, family...',
      editPerfumeTitle: 'Edit perfume data',
      deletePerfumeTitle: 'Remove from catalog',
      reviewsTitle: 'Community Review Moderation Queue',
      reviewsSubtitle: 'Review incoming reviews to prevent spam or offensive words before they appear publicly on catalog detail pages.',
      filterPending: 'Awaiting Approval',
      filterAll: 'All Reviews',
      reviewApproved: 'Approved',
      reviewPendingBadge: 'Awaiting Moderation',
      reviewsEmpty: 'No reviews in this queue. All reviews have been processed.',
      reviewBy: 'By:',
      reviewLongevity: 'Longevity:',
      approve: 'Approve',
      suspend: 'Suspend',
      deletePermanentTitle: 'Delete permanently',
      // Fase N10 (W-20): confirm before delete in Admin.
      confirmDeleteTitle: 'Delete {0}?',
      confirmDeleteBodyPerfume: 'Perfume “{0}” will be removed from the catalog. This cannot be undone.',
      confirmDeleteBodyReview: 'This review will be permanently deleted. This cannot be undone.',
      confirmDeleteButton: 'Delete',
      confirmDeleteCancel: 'Cancel',
      confirmDeleteReviewLabel: 'review',
      cancelButton: 'Cancel',
      exportCsv: 'Export CSV',
      flagsTitle: 'Feature Flag Settings (ADM-10)',
      flagsSubtitle: 'Control app functionality dynamically without redeploying.',
      flagsReadOnlyNote: 'Values below are code configuration (not switches): changes require a new deployment.',
      formEditTitle: 'Edit Perfume: {0}',
      formAddTitle: 'Add New Perfume',
      formName: 'Perfume Name:',
      formNameExample: 'Example: Solitude',
      formBrand: 'Brand:',
      formBrandExample: 'Example: Oullu',
      formFamily: 'Fragrance Family:',
      formErrorNameRequired: 'Perfume name is required.',
      formErrorBrandRequired: 'Brand is required.',
      formErrorSourceUrlRequired: 'Official source URL is required.',
      formErrorSummary: 'Complete the following required fields before saving:',
      formSourceUrlLabel: 'Official source URL',
      formOrigin: 'Brand Origin:',
      formOriginLocal: 'Indonesian Local',
      formOriginIntl: 'International',
      formPrice: 'Official Price (Rp):',
      formSize: 'Bottle Size (ml):',
      formNotes: 'Notes Pyramid:',
      formSave: 'Save Changes',
      formAdd: 'Add to Catalog',
      headerTitle: 'Senstoria Control Center & Analytics',
      thClickId: 'Click ID',
      thSource: 'Source Placement',
      thPerfumeBrand: 'Perfume & Brand',
      thOfficialPrice: 'Official Price',
      thHeatFit: 'Heat Fit',
      crudKicker: 'CATALOG CRUD',
      formNotesTopExample: 'Top Notes (Bergamot, Pink Pepper)',
      formNotesHeartExample: 'Heart Notes (Cardamom, Rose)',
      formNotesBaseExample: 'Base Notes (Cedarwood, Vetiver)',
      headerSubtitle: 'Monitor Shopee/Tokopedia affiliate click conversion, the Scent Finder quiz funnel, the community review moderation queue, catalog management, and feature flag settings.',
      tabOrders: 'Orders ({0})',
      ordersTitle: 'Orders',
      ordersSubtitle: 'Manage full-size orders: advance status along New → Paid → Shipped → Completed / Cancelled.',
      ordersEmpty: 'No orders yet.',
      ordersLoading: 'Loading orders…',
      ordersLoadError: 'Orders could not be loaded. Try again.',
      tabShared: 'Shared Stories ({0})',
      sharedTitle: 'Shared stories',
      sharedSubtitle: 'Share links created by story owners. Admins can revoke any link; reports from the public page are recorded here.',
      sharedEmpty: 'No stories have been shared yet.',
      sharedLoading: 'Loading shared stories…',
      sharedLoadError: 'Shared stories could not be loaded. Try again.',
      thStory: 'Story',
      thAuthor: 'Owner',
      thSharedStatus: 'Status',
      thReports: 'Reports',
      thSharedDate: 'Date',
      sharedActive: 'Active',
      sharedRevoked: 'Revoked',
      revokeSharedButton: 'Revoke link',
      sharedRevokedToast: 'Link revoked.',
      sharedRevokeFailed: 'Could not revoke the link. Try again.',
      thOrder: 'Order',
      thBuyer: 'Buyer',
      thItems: 'Items',
      thTotal: 'Total',
      thOrderStatus: 'Status',
      thDate: 'Date',
      advanceButton: 'Change to {0}',
      cancelOrderButton: 'Cancel',
      trackingPlaceholder: 'Tracking no.',
      trackingSaved: 'Tracking number saved.',
      navDashboard: 'Dashboard',
      navCatalog: 'Catalog',
      navBrands: 'Brands',
      navProducts: 'Products',
      navReviews: 'Review Moderation',
      navOrders: 'Orders',
      navShared: 'Shared Stories',
      navFlags: 'Feature Flags',
      navMenuOpen: 'Open menu',
      navMenuClose: 'Close menu',
      sidebarRole: 'Super Admin',
      productsComingSoon: 'The Products section is being built — the Try It First decant list will appear here.',
      productsTitle: 'Decant Products (Try It First)',
      productsSubtitle: 'Decant products sold by Senstoria itself. Currently Coming Soon only.',
      productsDummyNotice: 'Dummy / preview data — not real stock, prices, or offers. This list only previews how decant products look; real decant products are still Coming Soon.',
      productsRealStatus: 'Coming Soon',
      productsEmpty: 'No decant preview products yet.',
      productsThProduct: 'Product',
      productsThSize: 'Size',
      productsThStatus: 'Status',
      productsThPreview: 'Preview status (dummy)',
      // Admin Surge full (work/admin-surge-full).
      navSettings: 'Settings',
      navSystem: 'System',
      storeSwitcherCurrent: 'Current store',
      sidebarSearch: 'Search menu…',
      sidebarSearchNoResult: 'No menu matches.',
      collapseSidebar: 'Collapse sidebar',
      expandSidebar: 'Expand sidebar',
      headerStore: 'Store',
      headerAttention: 'Attention',
      headerAllGood: 'All good',
      headerSearchButton: 'Search…',
      headerNotifications: 'Notifications',
      notificationsEmpty: 'No notifications yet.',
      paletteTitle: 'Search the admin panel',
      palettePlaceholder: 'Search pages or perfumes…',
      palettePages: 'Pages',
      palettePerfumes: 'Perfumes',
      paletteHint: '↑↓ to navigate, Enter to select, Esc to close',
      paletteEmpty: 'No results for “{0}”.',
      catalogSubAll: 'All perfumes',
      catalogSubPublished: 'Published',
      catalogSubDraft: 'Draft',
      productsSubAll: 'All decants',
      productsSub5: '5 ml decants',
      productsSub10: '10 ml decants',
      dashWelcome: 'Welcome to Senstoria',
      dashWelcomeSub: 'Store and catalog summary — every number comes from data actually recorded.',
      dashRangeLabel: 'Date range',
      dashRange7: 'Last 7 days',
      dashRange30: 'Last 30 days',
      dashRange90: 'Last 90 days',
      dashRangeAll: 'All time',
      dashExport: 'Export',
      dashNewProduct: 'New product',
      dashVsPrevious: 'Vs previous period: {0}',
      dashTrendNew: 'new',
      dashTrendNoData: 'no previous-period data yet',
      statOrders: 'Orders',
      statOrdersSub: '{0} completed',
      chartVelocityTitle: 'Inventory velocity',
      chartVelocitySubtitle: 'Published perfumes per family',
      chartTopCategories: 'Top categories',
      chartTopCategoriesSub: 'By published perfume count',
      chartViewAll: 'View all',
      stocksTitle: 'Inventory stocks',
      stocksSubtitle: 'Across all catalog statuses',
      stocksAll: 'All ({0})',
      stocksPublished: 'Published ({0})',
      stocksDraft: 'Draft ({0})',
      stocksReview: 'Review ({0})',
      paginationRowsPerPage: 'Rows per page',
      paginationOf: '{0}–{1} of {2}',
      paginationPrev: 'Previous',
      paginationNext: 'Next',
      catalogPhotoVerified: 'Photo verified',
      catalogPhotoMissing: 'No photo yet',
      photoUploadDrive: 'Upload via Drive',
      photoUploadDriveNote: 'Or upload to Google Drive — the photo is stored in your Drive and shared publicly so it can appear in the catalog. Direct upload to Firebase Storage is still postponed until the Blaze decision.',
      photoUploadDriveSetupMissing: 'Drive upload is not set up — set VITE_GOOGLE_DRIVE_CLIENT_ID in the environment.',
      photoUploadDriveUploading: 'Uploading to Drive…',
      photoUploadDriveSuccess: 'Photo uploaded to Drive.',
      photoUploadDriveErrorNotImage: 'Choose an image file (JPG, PNG, or WebP).',
      photoUploadDriveErrorPopupBlocked: 'The Google popup was blocked — allow popups for this site and try again.',
      photoUploadDriveErrorPopupClosed: 'The Google window was closed before finishing.',
      photoUploadDriveErrorAccessDenied: 'Drive access was denied — try again and allow access when asked.',
      photoUploadDriveErrorUpload: 'Failed to upload to Drive — check your connection and try again.',
      photoUploadDriveErrorPermission: 'The photo uploaded, but sharing it publicly failed — visitors may not be able to open the link.',
      photoUploadDriveErrorGis: 'Failed to load Google sign-in — check your connection and try again.',
      photoUploadDriveErrorToken: 'Failed to get Drive permission — try again.',
      photoPickDrive: 'Pick from Drive',
      photoPickDriveSetupMissing: 'Pick from Drive is not set up — set VITE_GOOGLE_DRIVE_CLIENT_ID and VITE_GOOGLE_DRIVE_API_KEY in the environment.',
      photoPickDrivePicking: 'Choosing from Drive…',
      photoPickDriveSuccess: 'Photo picked from Drive.',
      photoPickDriveErrorNoApiKey: 'Drive API key is not set up — set VITE_GOOGLE_DRIVE_API_KEY in the environment.',
      photoPickDriveErrorPickerLoad: 'Failed to load the Google Drive picker — check your connection and try again.',
      photoPickDriveErrorToken: 'Failed to get Drive permission — try again.',
      photoPickDriveErrorPermission: 'The photo could not be shared publicly — visitors may not be able to open the link.',
      photoPickDriveErrorFailed: 'Failed to pick from Drive — try again.',
      photoPickDriveCancelled: 'Drive selection cancelled.',
      productsTabAll: 'All ({0})',
      productsTab5: '5 ml ({0})',
      productsTab10: '10 ml ({0})',
      ordersTabAll: 'All ({0})',
      ordersTabBaru: 'New ({0})',
      ordersTabDibayar: 'Paid ({0})',
      ordersTabDikirim: 'Shipped ({0})',
      ordersTabSelesai: 'Completed ({0})',
      ordersTabBatal: 'Cancelled ({0})',
      settingsTitle: 'Settings',
      settingsSubtitle: 'Manage your store settings and preferences.',
      settingsGeneralTab: 'General',
      settingsStoreName: 'Store name',
      settingsContactEmail: 'Contact email',
      settingsTimezone: 'Timezone',
      settingsCurrency: 'Currency',
      settingsLanguage: 'Language',
      settingsReadOnlyNote: 'Values below are read from the app configuration and the signed-in admin account. Settings cannot be saved from the panel yet — changes require a new deploy.',
      // Admin Surge sections.
      navInventory: 'Inventory',
      navInventoryLedger: 'Stock ledger',
      navInventoryReorder: 'Reorder queue',
      navInventoryPurchase: 'Purchase orders',
      navCustomers: 'Customers',
      navCustomersAll: 'All customers',
      navCustomersGroups: 'Groups',
      navCategories: 'Categories',
      navPromotions: 'Promotions',
      navAnalytics: 'Analytics',
      inventoryTitle: 'Inventory',
      inventorySubtitle: 'Stock, reorders, and purchasing — Senstoria holds no bottle stock; Stage 1 decants are Coming Soon only.',
      inventoryLedgerTitle: 'Stock ledger',
      inventoryLedgerBody: 'No stock records yet. Senstoria holds no bottle stock — the catalog is an affiliate-link product list, and decants are still Coming Soon.',
      inventoryReorderTitle: 'Reorder queue',
      inventoryReorderBody: 'No reorder queue yet. No stock is tracked, so there is no reorder threshold.',
      inventoryPurchaseTitle: 'Purchase orders',
      inventoryPurchaseBody: 'No purchase orders yet. Stock purchasing does not happen in Stage 1.',
      customersTitle: 'Customers',
      customersSubtitle: 'Registered Senstoria users.',
      customersTabAll: 'All ({0})',
      customersTabGroups: 'Groups ({0})',
      customersThEmail: 'Email',
      customersThName: 'Name',
      customersThJoined: 'Joined',
      customersEmpty: 'No registered users recorded yet — or the list could not be loaded (Firestore rules not published yet).',
      customersGroupsTitle: 'Groups',
      customersGroupsBody: 'No customer groups yet. No groups have been created.',
      categoriesTitle: 'Categories',
      categoriesSubtitle: 'Perfume families from the catalog — counted from real data.',
      categoriesThCategory: 'Category',
      categoriesThCount: 'Published perfumes',
      categoriesThShare: 'Share',
      categoriesEmpty: 'No family on published perfumes yet.',
      categoriesViewCatalog: 'View in Catalog',
      promotionsTitle: 'Promotions',
      promotionsSubtitle: 'Promo codes valid at checkout.',
      promotionsThCode: 'Code',
      promotionsThDiscount: 'Discount',
      promotionsThMin: 'Min. spend',
      promotionsThStatus: 'Status',
      promotionsEmpty: 'No active promo codes. Promo codes are validated at checkout; the code list can only be read once admin access rules are enabled.',
      promotionsActive: 'Active',
      promotionsInactive: 'Inactive',
      promotionsNoMin: 'No minimum',
      settingsTeamTab: 'Team',
      settingsPaymentsTab: 'Payments',
      settingsNotificationsTab: 'Notifications',
      settingsBillingTab: 'Billing',
      settingsLocationsTab: 'Locations',
      settingsSuppliersTab: 'Suppliers',
      settingsTeamTitle: 'Team',
      settingsTeamBody: 'Admin accounts that can sign in to this panel.',
      settingsTeamAdmin: 'Admin',
      settingsTeamRole: 'Super Admin',
      settingsTeamNote: 'Team management (invite/remove admins) is not set up yet — admins are added via Firebase Console by the founder.',
      settingsPaymentsTitle: 'Payments',
      settingsPaymentsBody: 'Order payments use Midtrans — currently disabled.',
      settingsPaymentsNote: 'The founder postponed Midtrans (no keys, no setup). Paid orders cannot be created yet; the bag/cart is for decants only.',
      settingsNotificationsTitle: 'Notifications',
      settingsNotificationsBody: 'No notification preferences configured yet. The header bell shows an empty state until there are notifications.',
      settingsBillingTitle: 'Billing',
      settingsBillingBody: 'No billing data yet. Senstoria bills no subscriptions in Stage 1.',
      settingsLocationsTitle: 'Locations',
      settingsLocationsBody: 'Senstoria operates online only. Timezone Asia/Jakarta, currency IDR.',
      settingsSuppliersTitle: 'Suppliers',
      settingsSuppliersBody: 'No suppliers recorded yet.',
      customersLoading: 'Loading customers…',
      customersLoadError: 'Customers could not be loaded. Try again.',
      promotionsLoading: 'Loading promotions…',
      promotionsLoadError: 'Promotions could not be loaded. Try again.',
      formSectionGeneral: 'Product Details',
      formSectionMedia: 'Media',
      formSectionVariants: 'Variants',
      formSectionStatus: 'Status',
      formSectionOrganization: 'Organization',
      brandsTitle: 'Brands',
      brandsSubtitle: 'Brand list for the Brand dropdown in the perfume form. Brand origin lives here, not on each perfume.',
      brandsLoading: 'Loading brands…',
      brandsLoadError: 'Brands could not be loaded. Try again.',
      brandsEmpty: 'No brands yet. Add the first brand below.',
      brandsAdd: 'Add Brand',
      brandsThName: 'Name',
      brandsThOrigin: 'Origin',
      brandsThActions: 'Actions',
      brandsFormName: 'Brand name',
      brandsFormSave: 'Save Brand',
      brandsFormCancel: 'Cancel',
      brandsFormEdit: 'Edit',
      brandsNameRequired: 'Brand name is required.',
      formSectionAffiliate: 'Affiliate',
      formAffiliateShopee: 'Shopee link',
      formAffiliateTokopedia: 'Tokopedia link',
      formAffiliateHint: 'Affiliate links for this product. Leave empty if none yet.',
      formBrandEmptyNote: 'No brands yet — add one via the Brands menu first.',
      formBrandLegacyNote: 'This brand is not in the Brands list yet.',
      formFamilySecondaryHint: 'Choose a main family first to see its subfamilies.',
      formVariantsAdd: 'Add variant',
      formVariantsRemove: 'Remove variant',
      formVariantsMaxNote: 'Maximum 3 variants.',
      formVariantDefault: 'Default',
      formBackToCatalog: 'Back to catalog',
      filterEmpty: 'No rows match this filter.',
      statClicks: 'Total Affiliate Clicks (Counted)',
      statReviews: 'Community Reviews',
      statPendingReviews: '{0} Pending Moderation',
    },
    stateViews: {
      loadingLabel: 'Loading…',
      errorTitle: 'Something went wrong',
      errorBody: "This content couldn't load. Anything you already filled in is still there — try again in a moment.",
      retryLabel: 'Try again',
      emptyFilterTitle: 'No matches',
      emptyFilterBody: 'Nothing matches. Try different words or clear the filters.',
      emptyFilterBodyQuery: 'No results for “{0}”. Try different words or clear the filters.',
      clearFiltersLabel: 'Clear all filters',
      notFoundTitle: 'Perfume not found',
      notFoundBody: 'This link may be out of date, or the perfume is no longer in the catalog.',
      backToCatalogLabel: 'Back to Catalog',
      emptyHomeTitle: 'Your shelf is still empty',
      emptyHomeBody: "Add your first bottle, or browse the catalog to find a perfume you'd like to try.",
      browseCatalogLabel: 'Browse the Catalog',
      offlineTitle: "You're offline",
      offlineBody: 'You can still browse pages that already loaded. Adding or changing data needs a connection.',
      previewBarLabel: 'Previewing state',
      previewBarSelectLabel: 'Choose preview state',
      previewBarExit: 'Exit preview',
      previewStateEmpty: 'Empty',
      previewStateEmptyFilter: 'Empty (filtered results)',
      previewStateLoading: 'Loading',
      previewStateError: 'Error',
      previewStateOffline: 'Offline',
      previewStateDestructive: 'Destructive',
    },
    legalModal: {
      closeAria: 'Close the legal window',
      kicker: 'INDONESIAN REGULATORY & LEGAL COMPLIANCE',
      title: 'Senstoria Legal & Privacy Information Center',
      subtitle: 'Full transparency on personal data protection, editorial integrity without commercial interference, and affiliate disclosure.',
      tabDataRights: 'Data Rights & Export Center',
      tabContact: 'DPO Contact & Help',
      contactDpoTitle: 'Data Protection Officer (DPO)',
      contactDpoName: 'Senstoria Data Protection Officer',
      contactDpoResponse: 'Data request response: maximum 3 x 24 working hours under UU PDP.',
      contactOfficeTitle: 'Office & Correspondence',
      contactOfficeName: 'Senstoria Atelier Indonesia',
      contactOfficeAddress: 'Senopati area, Kebayoran Baru, South Jakarta, DKI Jakarta 12190',
      exporting: 'Exporting...',
      downloadData: 'Download Personal Data (JSON)',
      exportSuccess: 'Your personal data archive has been downloaded to your computer.',
      erasureTitle: 'Account Deletion & Data Erasure Right (Right to Erasure — Article 8, UU PDP)',
      erasureBody: 'This will permanently delete your entire wardrobe bottle collection, daily spray logs, scent stories, Scent Finder quiz answers, and login session. This action is final.',
      deletionSuccess: 'All your data has been destroyed in accordance with the UU PDP. The page will reload...',
      deleteConfirmBefore: 'Type the text ',
      deleteConfirmAfter: ' below to confirm:',
      destroyButton: 'Permanently Destroy Data',
      portabilityTitle: 'Data Portability Right (UU PDP Article 7)',
      portabilityBody: 'Download your profile data, bottle collection, wear logs, scent stories, reviews, quiz preferences, and order history as a structured JSON file.',
      exportIncludesServer: 'When you are signed in, the export includes your Firestore server data; when signed out, only this device\'s data.',
      exportError: 'Export failed. Please try again; your data was not changed.',
      deletionNeedsRelogin: 'Your server data has been deleted ({count} documents). Because your session is old, your login account was not deleted yet: please sign out, sign in again, then repeat the deletion to remove your login account.',
      deletionError: 'Deletion failed. Some data may remain; please try again.',
    },
    legalPage: {
      backHome: '← Back to Home',
      tabPrivacy: 'Privacy Policy',
      tabTerms: 'Terms & Conditions',
      tabAffiliate: 'Affiliate Disclosure',
      tabFaq: 'FAQ',
      privacyTitle: 'Privacy Policy',
      privacyIntro: 'Senstoria complies with Law No. 27 of 2022 on Personal Data Protection (UU PDP). This page explains what data we process, on what basis, and what rights you have.',
      privacyS1H: '1. Data we collect',
      privacyS1B: 'Only data you voluntarily provide for the fragrance curation service: account (email), bottle collection, wear logs, scent stories, reviews, and Scent Finder quiz preferences. We do not sell your data to advertisers.',
      privacyS2H: '2. Legal basis for processing',
      privacyS2B: 'Processing is based on your explicit consent (Article 20 paragraph (2) letter a, UU PDP) when you create an account and tick the consent box on the sign-up form. You may withdraw consent at any time by deleting your account or contacting us.',
      privacyS3H: '3. Data subject rights',
      privacyS3B: 'You have the right to access, correct, and request a portable copy (JSON) of your data through the in-app Data Rights menu, and to request erasure through the DPO contact below.',
      privacyS4H: '4. Storage and security',
      privacyS4B: 'Account data is stored while your account is active. Your Journal (wear logs and scent stories) is private: it is never shown to other users. We do not display your personal data on any public page.',
      privacyS5H: '5. Tracking, Retention & Processing Notes',
      privacyS5B: 'Senstoria uses no third-party trackers (no Google Analytics, Meta Pixel, or similar). The only logging is server-side affiliate clicks — with no user identity — and sanitized error reports: email addresses, tokens, passwords, and secret-bearing URLs are never sent. Account data is kept while the account is active; after deletion, the user\'s Firestore documents and login account are deleted. Affiliate clicks are not user-linked, so there is nothing to erase there.',
      // Fase N10 (C-05): cookie policy as Privacy section 6.
      privacyS6H: '6. Cookies',
      privacyS6B: 'Senstoria uses no third-party tracking cookies (no Google Analytics, Meta Pixel, or similar). Storage on your device is only used to make the app work: your sign-in session, language choice, onboarding status, wishlist, and decant bag. Clearing the app data on your device removes this local storage.',
      termsTitle: 'Terms & Conditions',
      termsIntro: 'Senstoria is an independent fragrance curation platform. Match scores, note pyramids, and performance indexes are compiled from comparative research with no commercial sponsorship from any brand.',
      termsS1H: '1. Review and story standards',
      termsS1B: 'Every review and story must reflect a real wear experience on skin. Spam, hidden promotion, or hate speech is moderated; only approved reviews appear publicly. Scent stories are private and are never shared with other users.',
      termsS2H: '2. Match scores are guidance, not a guarantee',
      termsS2B: "The Finder uses deterministic taste matching across 6 dimensions (notes & family, climate, occasion, longevity, gender expression, budget) with calibration shown in the result as points + adjustment = total score. Scores help you choose; they do not guarantee a fit on every person's skin. Fields the official brand does not state are shown as 'No data', never guessed.",
      termsS3H: '3. Purchases through marketplaces',
      termsS3B: 'Senstoria does not sell perfumes on this site in Stage 1. Buy buttons take you to the official store on Shopee or Tokopedia; price, stock, and purchase terms follow that store.',
      termsS4H: '4. Your account',
      termsS4B: 'You are responsible for keeping your account confidential and for the content you submit. Never share your password with anyone.',
      affiliateTitle: 'Affiliate Disclosure',
      affiliateIntro: 'Some Buy links to Shopee and Tokopedia are affiliate links. This page explains what that means — and what we never do.',
      affiliateS1H: '1. Zero markup',
      affiliateS1B: 'The price you pay at the partner store is the same as that store\'s regular price. Senstoria does not raise prices by a single cent.',
      affiliateS2H: '2. How links work',
      affiliateS2B: 'Buy buttons redirect through the /go endpoint with a 302 redirect to the official product page, via an allowlist of domains (Shopee and Tokopedia). Clicks are logged without personal data for reporting purposes.',
      affiliateS3H: '3. Commission never affects ranking',
      affiliateS3B: 'Affiliate commission — where applicable — never affects Finder scores, catalog order, or recommendations. Rankings always come from taste fit, not from commission.',
      faqTitle: 'Frequently Asked Questions',
      faqIntro: 'Short answers to the questions most often asked about Senstoria.',
      faqQ1: 'What is Senstoria?',
      faqA1: 'A personal fragrance library and discovery tool: store your bottle collection, log wears and scent stories, and discover perfumes through a Scent Finder that explains its reasons.',
      faqQ2: 'How does the Finder score work?',
      faqA2: 'The Finder rates 6 dimensions — notes & family, tropical climate, occasion, longevity, gender expression, and budget — then applies calibration (evidence shrinkage, conflict cap, and ceiling) shown as points + adjustment = total score. It is not a trained AI model; the label is taste matching.',
      faqQ3: "What does 'No data' mean?",
      faqA3: 'The official brand does not state that field, so we show it empty. We never guess notes, family, longevity, or occasion from marketplace listings.',
      faqQ4: 'Is my Journal private?',
      faqA4: 'Yes. Wear logs and scent stories are visible only to you. Reviews are different: a review appears publicly only after moderation approval.',
      faqQ6: 'How do I export or delete my data?',
      faqA6: 'JSON export is available through the in-app Data Rights menu. Account data erasure can be requested via the DPO email (dpo@senstoria.id); full server-side erasure is being prepared for the beta stage.',
      faqQ7: 'Does Senstoria sell perfumes?',
      faqA7: 'Not in Stage 1. For now you buy through official stores on marketplaces via Buy links. Direct sales only open through later metric and legal gates.',
      // Fase N10 (C-04): last-updated date per legal tab.
      lastUpdated: 'Last updated: {0}',
      updatedPrivacyDate: 'November 28, 2026',
      updatedLegacyDate: 'October 30, 2026',
    },
    authModal: {
      titleSignin: 'Sign In to Senstoria',
      titleSignup: 'Create a New Account',
      subtitleSignin: 'Access your fragrance wardrobe and scent diary notes on all your devices.',
      subtitleSignup: 'Sign up to save your fragrance wardrobe and scent diary across devices.',
      tabSignin: 'Email Sign In',
      tabSignup: 'Sign Up',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@email.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'At least 6 characters',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      consentPrefix: 'I agree to the ',
      consentMiddle: ' and the ',
      consentSuffix: ' of Senstoria.',
      termsLink: 'Terms of Use',
      privacyLink: 'Privacy Policy',
      submitSignin: 'Sign In',
      submitting: 'Processing…',
      submitSignup: 'Register Now',
      authBack: 'Back',
      authSwitchToSignup: "Don't have an account? Sign Up",
      authSwitchToSignin: 'Already have an account? Sign In',
      providerGoogle: 'Sign in with Google',
      providerApple: 'Sign in with Apple',
      providerDivider: 'or',
      resendVerification: 'Resend verification link',
      verificationResent: 'Verification link resent. Check your inbox — and your spam folder.',
      passwordRulesTitle: 'Password rules',
      passwordMinLength: 'At least 6 characters',
      passwordRuleMet: 'Met',
      passwordRuleUnmet: 'Not met yet',
    },
    buySheet: {
      opsiPembelianRepurchaseResmi: "Official Purchase & Repurchase Options",
      opsiPembelianKatalog: 'Buy Options',
      beliDiEcommerce: 'Buy in E-Commerce',
      hargaReferensi: "Reference Price:",
      pilihMitraMarketplaceResmi: "Select Official Marketplace Partner:",
      beliResmiDiShopeeMall: "Buy on Shopee Mall",
      beliResmiDiTokopediaOfficial: "Buy on Tokopedia Official",
      kamiBisaMenerimaKomisiJikaKamuMembel: "We may earn a commission if you buy through these links. It never changes your match score.",
      originTierLocal: 'Indonesian Artisan',
      originTierGlobal: 'Global Designer',
      addToBag: 'Add to Bag',
    },
    catalogView: {
      katalogTerkurasi: "Curated catalog",
      eksplorasiKoleksiParfum: "Explore Fragrance Database",
      menampilkan0DariTotal1Parfum: "Showing {0} of {1} fragrances",
      cariNamaParfumBrandAtauNotesCthBerg: "Search name, brand, or notes",
      searchLabel: 'Search name, brand, or notes',
      clearLabel: 'Clear search',
      semuaAroma: "All Families",
      filterAktif: "Active Filters:",
      hapusSemua: "Clear All",
      filterHeading: "Filter",
      sesuaikanKriteriaPencarianParfum: "Refine fragrance search criteria",
      hapus: "Clear",
      tampilkan0Parfum: "Show {0} Perfumes",
      hargaReferensi: "Reference price:",
      sortLabel: 'Sort:',
      sortOptions: [
      { value: 'name-asc', label: 'Name (A–Z)' },
      { value: 'name-desc', label: 'Name (Z–A)' },
      { value: 'brand-asc', label: 'Brand (A–Z)' },
      { value: 'year-desc', label: 'Newest First' },
      { value: 'price-asc', label: 'Price (Lowest)' },
      { value: 'price-desc', label: 'Price (Highest)' },
    ],
      sortHeading: 'Sort By',
      occasionHeading: 'Occasion',
      occasionOptions: [
      { value: 'daily', label: 'Daily' },
      { value: 'office', label: 'Office' },
      { value: 'casual', label: 'Casual' },
      { value: 'date_night', label: 'Date Night' },
      { value: 'formal', label: 'Formal' },
      { value: 'night_out', label: 'Night Out' },
      { value: 'sport', label: 'Sport' },
    ],
      heroEyebrow: 'Newest Release',
      heroSeeAll: 'Shop All',
      heroViewDetail: 'View Details',
      tilesTitle: 'Fragrance Families',
      suggestionsLabel: 'Search suggestions',
      suggestionPerfume: 'Fragrance',
      suggestionFamily: 'Family',
      suggestionNote: 'Note',
      searchEmptyTitle: "No results for '{0}'.",
      searchTrySuggestion: "Try '{0}'",
      familyEmptyTitle: 'No {0} fragrances published yet.',
      familyEmptyBody: 'No fragrances from this family have been published in the Senstoria catalog yet — try another family or clear the filters.',
      drawerReset: 'Reset ({0})',
      drawerApply: 'Apply',
      removeFilterAria: 'Remove {0} filter',
      originHeading: 'Brand Origin',
      familyHeading: 'Olfactive Families',
      concentrationHeading: 'Concentration',
      brandHeading: 'Specific Brand',
      priceHeading: 'Price',
      priceMinLabel: 'Minimum price',
      priceMaxLabel: 'Maximum price',
      priceMinPlaceholder: 'Price...',
      priceMaxPlaceholder: 'Price...',
      priceReset: 'Reset to all prices',
      priceAllLabel: 'All prices',
      hideFilters: 'Hide Filter',
      showFilters: 'Show Filter',
      filtersHiddenNote: 'Filter panel hidden — press Show Filter to bring it back.',
      viewAll: 'See All',
      popupApply: 'Add',
      popupSearchPlaceholder: 'Search options...',
      popupNoOptions: 'No options match this search.',
      selectedSuffix: 'selected',
      originLocal: 'Indonesian Local',
      originIntlChip: 'International',
      originIntlLabel: 'International / Global',
      originNoData: 'Brand countries are not verified for perfumes in this catalog yet.',
      genderHeading: 'For Whom',
      genderFeminine: 'For Her',
      genderMasculine: 'For Him',
      genderUnisex: 'For All',
      genderNoData: 'Gender labels are not available for perfumes in this catalog yet.',
      yearHeading: 'Year of Release',
      yearNoData: 'Release year is not available for perfumes in this catalog yet.',
      reviewHeading: 'Rating',
      reviewNoData: 'No verified review ratings for this catalog yet.',
      reviewAndUp: '★ & up',
      emptyTitle: 'No perfumes match these filters',
      emptyBody: 'Try adjusting your filter combination or search keywords.',
      clearAllFilters: 'Clear All Filters',
      toggleWishlistTitle: 'Toggle Wishlist',
      saveToWishlistAria: 'Save to wishlist',
      buyButton: 'Buy',
      buyButtonAria: 'Buy {0} {1}',
      priceEstimateTitle: '± = price may change on the marketplace',
      addToCompareTitle: 'Add to Compare',
      addToCompareAria: 'Add to comparison',
      compareModeToggle: 'Product Comparison',
      compareModeToggleAria: 'Turn on product comparison mode',
      compareShort: 'Compare',
      compareModeActiveHint: 'Comparison mode is on — tap a card to pick up to 3 perfumes; tap again to remove it. The Love button keeps working on its own.',
      compareSelectedLabel: 'Selected',
      historyLabel: 'History:',
    },
    compareTray: {
      bukaKomparasi: "Compare Now",
      trayAria: 'Perfume Comparison Tray',
      removeTitle: 'Remove {0}',
      removeAria: 'Remove {0} from comparison',
      slotLabel: '+ Slot {0}',
    },
    compareView: {
      komparasiSisiKeSisi: "SIDE-BY-SIDE COMPARISON",
      bandingkanKarakterKomposisiKetahanan: "Compare Scents, Performance & Value",
      dari3SlotParfumAktif: "of 3 perfume slots active",
      // Fase N10 (J-10/W-38): singular/plural "1 shared note".
      sharedNoteSingular: 'shared note detected',
      sharedNotePlural: 'shared notes detected',
      modeSorotPerbedaanAktif: "✓ Highlight Differences Active",
      sorotPerbedaanSaja: "Highlight Differences",
      tambahParfum: "Add Perfume",
      bandingkanParfum: "Compare perfumes",
      geserTabelUntukMelihatRincian: "Swipe table to view details",
      kesesuaianIklimPanas: "Heat Suitability",
      sangatCocokCuacaPanas: "Ideal for tropical heat",
      cocokRuangAcMalam: "Best in AC / evenings",
      hargaNilaiMl: "Price & Value / ml",
      pilihParfumUntukDibandingkan: "Select Perfume to Compare",
      bandingkanPiramidaAromaSpesifikasiMaks: "Compare notes pyramid & specs (max 3)",
      cariNamaAtauBrandParfum: "Search perfume name or brand...",
      tidakAdaParfumYangCocok: "No fragrances found.",
      tutup: "Close",
      buyOnShopee: 'Buy on Shopee',
      buyOnTokopedia: 'Buy on Tokopedia',
      originTierHeading: 'Brand Origin & Tier',
      longevityProjectionHeading: 'Longevity & Projection',
      shoppingActionsHeading: 'Shop & Try Actions',
      highlightNotesLabel: '★ Note Highlights:',
      sharedNoteLabel: '★ Shared note',
      removeTitle: 'Remove',
      addSlotButton: '+ Add Slot {0}',
      highlightNotesExplanation: 'Indicates fragrance notes shared by all perfumes you are comparing ({0}).',
      perBottleSize: 'Per {0}ml bottle',
    },
    libraryView: {
      koleksiPribadi: "Personal shelf & wardrobe",
      segmentWardrobe: 'Wardrobe',
      segmentJournal: 'Journal',
      lemariWewangianScentDna: "Fragrance Library & Scent DNA",
      botolAktif: "active bottles",
      favorit: "favorites",
      valuasiKoleksi: "Total Value",
      tambahBotolKeLemari: "Add Bottle to Shelf",
      sedangDipakai: "Currently Wearing",
      favorit2: "Favorites",
      kenanganBotolHabis: "Memories & Empties",
      dashboardScentDna: "Scent DNA Analysis",
      shelfButtonWearing: "Wearing",
      shelfButtonFavorites: "Favorites",
      shelfButtonMemories: "Memories",
      botolAktifYangSaatIniTersediaDiMeja: "Active bottles in your current fragrance rotation. Tap \"Log Wear\" to automatically track bottle level depletion.",
      bukaBukuHarianCerita: "Open Scent Diary & Journal →",
      menipis20: "Low (≤20%)",
      dipakai: "worn",
      editVolume: "Edit volume",
      wewangianYangMenarikMinatmuDanInginK: "Perfumes you want to buy. Wishlist items are not owned and do not count as collection bottles.",
      hapusDariWishlist: "Remove from wishlist",
      sudahPunyaPindahKeLemari: "Add to Collection",
      cobaDulu: "Try First",
      lihatDetail: "View Detail",
      wewangianYangMenjadiIdentitasKhasDan: "Fragrances marked as your signature favourites, carrying higher weight in your Scent DNA.",
      aromaKhasYangSelaluMemberiRasaTenang: "A signature companion that brings effortless presence and calm throughout the day.",
      catatanDiary: "Why I love it",
      arsipBotolYangTelahKosongAtauAromaM: "Emptied bottles and archived fragrance memories preserving your personal olfactory journey.",
      habis0Ml: "Empty (0 ml)",
      telahDisemprotSebanyak0KaliSelamaMen: "Worn {0} times throughout your fragrance journey.",
      profilScentDnaMembutuhkanMinimal3Par: "Scent DNA Requires at Least 3 Fragrances",
      tambahkanMinimal3ParfumKeLemarimuUnt: "Scent DNA reads your taste from your library — the more bottles, the sharper your profile.",
      lihatWishlistDiDiscover: "See your Wishlist in Discover",
      profilDnaAromaPribadi: "Personal Scent DNA Profile",
      karakterUtama0Devotee: "Primary Accord: {0} Devotee",
      memuatVisualisasiRadar: "Loading radar visualization...",
      kesesuaianIklimTropisIndonesia: "Indonesian Tropical Climate Suitability",
      siangTerikOutdoorTropis: "Tropical Daytime Outdoor",
      ruangBerAcSeharianKantor: "All-Day Air-Conditioned Office",
      malamHariCuacaHujan: "Evenings & Rain",
      totalVolumeTersisa: "Total Volume Remaining:",
      rataRataSisaIsiBotol: "Average Bottle Fill:",
      totalNilaiKoleksi: "Total Collection Value:",
      tambahParfumKeLemarimu: "Add Perfume to Library",
      kurasiKoleksiBotolParfumPersonalmu: "Add fragrance to your personal shelf",
      pilihDariKatalog0Kurasi: "Select from Catalog ({0} Curated)",
      pilihUkuranBotolMl: "Select Bottle Size (ml)",
      ukuranPenuhMl: "Full Size (ml)",
      editVolumeSisaBotol: "Update Bottle Level",
      perbaruiSisaVolumeCairanBotolParfum: "Adjust remaining volume in ml",
      favoriteToggleTitle: 'Toggle Favorite',
      saveToFavoriteAria: 'Save to favorites',
      favoriteBadgeAria: 'Favorite',
      dnaMatchBadge: 'MATCHES YOUR DNA',
      openDetails: 'Open Details →',
      chooseCatalogData: 'Choose Catalog Curated Data Only →',
      remainingLiquidLabel: 'Current Remaining Liquid (ml)',
      fullSizeLabel: 'Full Size: {0} ml',
      percentRemaining: 'remaining',
      saveBottleToWardrobe: 'Save Bottle to Wardrobe',
      dnaRecsHeading: 'Curated Perfume Recommendations for Your Scent DNA',
      dnaRecsSubtitle: 'Chosen from the catalog for harmony with your {0} scent and favourite note pyramid',
      searchCatalogLabel: 'Search Perfumes in Catalog',
      brandNameLabel: 'Brand Name',
      variantNameLabel: 'Perfume Variant Name',
      duplicateNotice: 'This perfume is already in our curated catalog with verified note data.',
      initialStatusLabel: 'Initial Status',
      markFavoriteLabel: 'Mark as Favorite Perfume',
      makeFavoriteLabel: 'Make Favorite Perfume',
      deleteBottleLabel: 'Delete Bottle',
      searchPlaceholder: 'Type a name or brand (e.g. HMNS, Oullu)...',
      brandExamplePlaceholder: 'Example: Le Labo, HMNS, or a local artisan',
      variantExamplePlaceholder: 'Example: Santal 33, Orgasm, Vanilla Mist',
      coverPhotoLabel: 'Product Cover Photo',
      coverPhotoHint: 'The photo is downscaled and stored on this device with your manual perfume, not uploaded to a server.',
      coverPhotoRemove: 'Remove photo',
      coverPhotoError: 'This photo could not be processed. Try another image file.',
      coverPhotoAlt: 'Perfume cover photo',
    },
    wishlistView: {
      title: 'Wishlist',
      edit: 'Edit',
      done: 'Done',
      backToLibrary: 'Back to Library',
      emptyTitle: 'No wishlist yet.',
      exploreCatalog: 'Browse Catalog',
      removeFromWishlist: 'Remove {0} from Wishlist',
      sizeSheetTitle: 'Size — {0}',
      sizeSheetSubtitle: 'Choose a bottle size before adding it to your Collection.',
      addToLibrary: 'Add to Collection',
    },
    // Discover (Dec 2026) — discovery hub: 4 cards to existing screens.
    discoverView: {
      title: 'Discover',
      intro: 'Every way to find a scent that fits — the quiz, from your shelf, the curator, decant trials, and the perfumes you want to try.',
      heroCta: 'Start the quiz',
      otherWaysHeading: 'Other ways in',
      finderTitle: 'Scent Finder',
      finderBody: 'Answer a short quiz and see each perfume’s match % for your taste.',
      fromShelfTitle: 'From Your Shelf',
      fromShelfBody: 'Pick up to three perfumes you love — we find their scent relatives through shared notes.',
      curatorTitle: 'Ask the Curator',
      curatorBody: 'Ask in your own words. The curator guides you to Finder — never picks a product, never changes a score.',
      tryItFirstTitle: 'Try it First',
      tryItFirstBody: 'Decant 5 ml / 10 ml — coming at launch.',
      wishlistTitle: 'Wishlist',
      wishlistBody: 'Perfumes you want to try.',
    },
    fromShelfView: {
      title: 'From Your Shelf',
      intro: 'Pick up to three perfumes you already love. We match their shared notes against the {0} published perfumes in our catalog today — the catalog is still small and growing, so results are shown as they are.',
      progressNone: 'Start with the one perfume you love most.',
      progressOne: 'Good start. Add more so your taste profile reads clearer.',
      progressTwo: 'One more for the fullest profile.',
      progressThree: 'Three favourites gathered — this is your taste profile.',
      slotEmpty: 'Not picked yet',
      removePick: 'Remove {0} from picks',
      clearPicks: 'Clear all picks',
      share: 'Share picks',
      shareCopied: 'Link copied',
      shareFailed: 'Could not copy the link',
      fromLemariHeading: 'Favourites on your shelf',
      searchLabel: 'Search the catalog',
      searchPlaceholder: 'Search name or brand…',
      searchNoResults: 'No published perfume matches that search.',
      resultsHeading: 'Related to your favourites',
      resultsCountOne: '{0} perfume',
      resultsCountMany: '{0} perfumes',
      reasonsLabel: 'Shared notes',
      refineHeading: 'Refine results',
      tabAll: 'All',
      tabTop: 'Top',
      tabHeart: 'Heart',
      tabBase: 'Base',
      genderAll: 'All',
      sortLabel: 'Sort',
      sortMatch: 'Best match',
      sortName: 'Name A–Z',
      clearFilters: 'Clear filters',
      removeFilter: 'Remove {0} filter',
      emptyNoPicksTitle: 'No picks yet',
      emptyNoPicksBody: 'Pick one perfume you love — from your shelf or from the catalog — and its scent relatives appear here, with the notes they share.',
      emptyNoMatchesTitle: 'No relatives in the catalog yet',
      emptyNoMatchesBody: 'Our catalog is still small, so no published perfume shares notes with your picks yet. Try another favourite, or taste first with a decant before committing.',
      emptyNoMatchesCta: 'See Try it First',
      emptyFilteredNotes: 'The note filters set everything aside. Loosen one note to see results again.',
      emptyFilteredGender: 'The gender filter set everything aside. Switch back to All to see results again.',
      emptyFilteredBoth: 'The note and gender filters together set everything aside. Loosen one of them to see results again.',
    },
    fragranceLibrary: {
      title: 'Fragrance Library',
      subtitle: 'Affiliate catalog — every published perfume, buy officially via Shopee and Tokopedia.',
    },
    curatorView: {
      title: 'Ask the Curator',
      intro: 'Ask about scent in your own words. The curator guides you to Finder — it never picks a product and never changes a score.',
      backLabel: 'Back',
      inputPlaceholder: 'Ask about scent…',
      inputLabel: 'Ask about scent',
      send: 'Send',
      you: 'You',
      curator: 'Curator',
      exampleLabel: 'EXAMPLE',
      openFinder: 'Open Finder',
      viewDetail: 'View Details',
      validatedLabel: 'validated explanation',
      rephrasedLabel: 'rephrased by LLM',
      exampleQuestion: 'Which scent is calm for a rainy day?',
      exampleHeadline: 'Calm scents are usually warm Woody ones, not sweet ones.',
      exampleGuidance: 'Try answering three things in Finder: family “Woody”, setting “cool evening”, and longevity “a full day”.',
      exampleRainNote: 'Finder has no rain option — “cool evening” is the closest choice: Finder scores cool evening air, not rain itself.',
      askCuratorLink: 'Don’t know note terms? Ask the Curator',
    },
    profileView: {
      title: 'Profile',
      editProfile: 'Edit Profile',
      signIn: 'Sign in',
      guestName: 'Guest',
      guestSubtitle: 'Sign in to see your profile.',
      memberSince: 'Member since {0}',
      orders: 'Orders',
      scentDna: 'Scent DNA',
      tryItFirst: 'Try it First',
      settings: 'Settings',
      inbox: 'Inbox',
      inboxSub: 'Senstoria system messages',
      membership: 'Membership',
      membershipSub: 'Account status, no points',
      visibility: 'Profile Visibility',
      about: 'About This Version',
      aboutSub: 'App version & licence',
      legalHeading: 'Information & Legal',
      shortcutsLabel: 'Profile shortcuts',
      backToHome: 'Back to Home',
    },
    streakInvite: {
      cardLabel: 'days in a row wearing perfume',
      cardLabelSingular: 'day in a row wearing perfume',
      shareButton: 'Share streak',
      shareSheetTitle: 'Share your streak',
      shareText: '{0} days in a row wearing perfume',
      shareTextSingular: '{0} day in a row wearing perfume',
      shareAction: 'Share',
      copyText: 'Copy text',
      copied: 'Copied',
      todayPending: 'Log a spray today to keep it going.',
      todayDone: 'Logged for today.',
      weekStripSummary: '{0} of the last 7 days logged',
      guestTitle: 'Your spray streak',
      guestBody: 'Sign in to start counting the days in a row you wear perfume. Your journal stays private.',
      emptyTitle: 'Start your first streak',
      emptyBody: 'Log a spray on the same day you wear perfume, and that day counts. A streak is a record of your own rhythm — not a race. Log it with the Log Wear button in your Library.',
      inviteHeading: 'Invite friends',
      inviteRowSub: 'Your personal invite link',
      inviteSheetTitle: 'Invite a friend to Senstoria',
      inviteBody: 'Send your personal link. A friend who joins through it will know you invited them — no rewards, no rankings.',
      inviteTransparency: 'Your friend will see your @handle on the invite page. Your journal stays private.',
      copyLink: 'Copy link',
      shareLink: 'Share link',
      inviteShareText: 'I use Senstoria to keep track of my perfumes. Join through my link: {0}',
      noHandleTitle: "You don't have an @handle yet",
      noHandleBody: 'Your invite link uses your @handle. Set a username in Edit Profile first, then come back here.',
      qrAlt: 'QR code for your invite link',
      invitedBy: 'Invited by @{0}',
      statHeading: 'Streak',
      statCurrentLabel: 'Current streak',
      statLongestLabel: 'Longest streak',
      statDays: '{0} days',
      statDaysSingular: '{0} day',
      momentDayTitle: 'Day {0}',
      momentExtendBody: 'Your streak continues today.',
      momentRestartBody: 'A fresh start for your rhythm.',
      momentStartBody: 'Your first streak starts today.',
      momentDismiss: 'Continue',
    },
    username: {
      label: "Username",
      set: "Set username",
      invalid: "Use 3–20 characters. Start with a letter a–z, then use letters a–z, digits, or underscores.",
      checking: "Checking availability…",
      available: "Available",
      taken: "Taken",
      checkFailed: "Could not check availability. Try again.",
      saveFailed: "Could not save username. Try again.",
      race: "This username was just taken. Choose another.",
    },
    editProfileView: {
      title: 'Edit Profile',
      changePhoto: 'Change Photo',
      photoUnavailable: "Profile photo upload isn't available yet. You'll be able to change your photo once Storage and admin upload are ready.",
      nameLabel: 'Full name',
      emailLabel: 'Email',
      emailHint: "Email can't be changed here.",
      save: 'Save',
      saved: 'Profile saved.',
      backToProfile: 'Back to Profile',
      signInRequired: 'Sign in to edit your profile.',
      nameRequired: "Name can't be empty.",
    },
    settingsView: {
      title: 'Settings',
      email: 'Email',
      changePassword: 'Change Password',
      passwordSent: 'Password reset link sent to your email.',
      passwordFailed: "Couldn't send the link. Try again.",
      linkedAccounts: 'Linked Accounts',
      language: 'Language',
      privacy: 'Privacy',
      privacySub: 'Privacy Policy · Terms',
      visibility: 'Profile Visibility',
      notifications: 'Notification Preferences',
      notificationsSub: 'New perfume releases',
      about: 'About This Version',
      deleteAccount: 'Delete Account',
      signOut: 'Sign Out',
      backToProfile: 'Back to Profile',
      guestEmailSub: 'Sign in to see your email',
    },
    languageView: {
      title: 'Choose Your Language',
      subtitle: 'Language changes the whole app. Your choice is saved to your account.',
      english: 'English',
      indonesian: 'Bahasa Indonesia',
      done: 'Done',
    },
    inboxView: {
      title: 'Inbox',
      emptyTitle: 'No messages yet.',
      emptyBody: 'Senstoria system messages will appear here.',
      welcomeTitle: 'Welcome to Senstoria',
      welcomeSub: 'Welcome article',
      backToProfile: 'Back to Profile',
      backToInbox: 'Back to Inbox',
      articleP1: 'Senstoria is a Personal Fragrance Library & Scent Discovery — a place where your perfume collection is kept as memory, not just a shopping list.',
      articleP2: 'Catalogue what you own, discover your scent DNA, and receive honest recommendations without marketing exaggeration or blind-buy regret.',
      articleP3: 'Start in 3 steps: discover your signature scent with the Scent Finder, add your first bottle to your Collection, then log your first spray in your Journal.',
      articleP4: 'Your Journal (wear logs and scent stories) is private: it is never shown to other users.',
      shippedTitle: 'Your order has shipped',
      shippedSub: 'Order {0} is on its way.',
    },
    onboardingView: {
      splashContinue: 'Continue',
      welcomeCopy: 'Your personal perfume library — memory first, shopping later.',
      welcomeStart: 'Start',
      welcomeSignIn: 'Sign in',
      skip: 'Skip',
      openerTitle: 'To personalise your experience, tell us a little about your taste.',
      continue: 'Continue',
      q1Step: 'Step 1 of 2',
      q1Title: 'Which perfume do you wear most often?',
      q1Sub: 'Your answer fills in the Finder — it never changes any score.',
      q1All: 'For me — all',
      q1Male: 'For me — men',
      q1Female: 'For me — women',
      q1Unknown: 'Not sure yet',
      q2Step: 'Step 2 of 2',
      q2Title: 'Which fragrance families and moods catch your eye?',
      q2Sub: 'Pick all that appeal to you — your answers fill in the Finder and never change any score.',
      q2Woody: 'Woody',
      q2Floral: 'Floral',
      q2Fresh: 'Fresh',
      q2Amber: 'Amber',
      q2Rainy: 'For rainy days',
      q2Night: 'For evenings',
      doneTitle: 'You’re all set!',
      doneExplore: 'Explore the App',
    },
    signedInView: {
      title: 'You’re signed in',
      greeting: 'Welcome back, {name}.',
      continue: 'Start Exploring',
    },
    notificationsView: {
      title: 'Notification Preferences',
      intro: "Don't miss new perfumes. Set your default reminders.",
      newReleases: 'New perfume releases',
      orderUpdates: 'Order updates',
      orderUpdatesNote: 'Notify me when my order status changes.',
      reminderLabel: 'Reminders',
      reminderWeek: '1 week before',
      reminderDay: '1 day before',
      reminderMinutes: '15 minutes before',
      phoneNote: 'You can manage notification permission in your phone Settings.',
      confirm: 'Confirm',
      saved: 'Preferences saved.',
      backToSettings: 'Back to Settings',
    },
    visibilityView: {
      title: 'Profile Visibility',
      intro: 'Choose who can see your profile and activity.',
      optionEveryone: 'Everyone',
      optionMembers: 'Members only',
      optionPrivate: 'Private',
      note: 'Your Journal stays private.',
      saved: 'Visibility saved.',
      backToSettings: 'Back to Settings',
    },
    aboutView: {
      title: 'About This Version',
      versionLabel: 'Version',
      licenseTitle: 'Interface pattern licence',
      licenseBody: "Senstoria's interface patterns are adapted from a study of Nike app patterns. No Nike assets, images, logos, or branding are used.",
      backToSettings: 'Back to Settings',
    },
    membershipView: {
      title: 'Membership',
      statusLabel: 'Account status',
      statusActive: 'Registered member',
      emailVerified: 'Email verified',
      emailUnverified: 'Email not verified',
      memberSince: 'Member since {0}',
      backToProfile: 'Back to Profile',
      signInRequired: 'Sign in to see your membership.',
    },
    ordersView: {
      title: 'Orders',
      emptyTitle: 'No orders yet.',
      emptyBody: 'You have no orders yet. Orders will appear here after you complete a payment.',
      exploreCatalog: 'Browse Catalog',
      backToProfile: 'Back to Profile',
      signInRequired: 'Sign in to see your orders.',
      signInButton: 'Sign In',
      statusBaru: 'New',
      statusDibayar: 'Paid',
      statusDikirim: 'Shipped',
      statusSelesai: 'Completed',
      statusBatal: 'Cancelled',
      cancelOrder: 'Cancel Order',
      cancelConfirmTitle: 'Cancel this order?',
      cancelConfirmBody: 'Order {0} will be cancelled. Orders already shipped cannot be cancelled.',
      cancelConfirmButton: 'Yes, cancel',
      cancelKeepButton: 'Keep my order',
      cancelledToast: 'Order cancelled.',
      cancelFailed: 'The order could not be cancelled. Try again.',
      detailTitle: 'Order Detail',
      itemsLabel: 'Items',
      shippingLabel: 'Delivery',
      trackingLabel: 'Tracking no.',
      noTracking: 'No tracking number yet.',
      paymentLabel: 'Payment',
      midtransLabel: 'Midtrans',
      orderDateLabel: 'Order date',
      viewDetail: 'View detail',
      backToList: 'Back to order list',
    },
    scentDnaView: {
      title: 'Scent DNA',
      backToProfile: 'Back to Profile',
      // Fase N10 (P15 + J-02): calm DNA page from Profile.
      gateTitle: 'Needs at least 3 perfumes.',
      gateBodyPublished: 'The catalog currently shows {0} published perfumes.',
      gateBodyCustom: 'Add your own bottle, including a custom bottle, to form your DNA.',
      gateProgress: '{0}/3 perfumes',
      sentenceDominant: 'Your DNA is dominated by {0} — {1}%.',
      sentenceShare: '{0} makes up {1}% of your DNA.',
      shareListLabel: 'DNA family shares',
      dimNotesFamily: 'Notes & Family',
      dimLongevity: 'Longevity',
      dimGender: 'Gender',
      longevityBandUnder2h: 'Under 2 hours',
      longevityBand2to4h: '2–4 hours',
      longevityBand4to6h: '4–6 hours',
      longevityBand6to8h: '6–8 hours',
      longevityBandOver8h: 'Over 8 hours',
      genderFeminine: 'Feminine',
      genderMasculine: 'Masculine',
      genderUnisex: 'Unisex',
    },
    logWear: {
      catatPemakaianAromaLogWear: "Log Fragrance Wear",
      kurangkanCairanBotolLacakKebiasaanSem: "Record sprays and track your daily scent",
      pemakaianBerhasilDicatat: "Wear Logged Successfully!",
      dikurangkanDariBotolmu: "decremented from bottle.",
      belumAdaBotolAktifDiLemarimuSilakan: "No active bottles in your library. Please add a bottle first.",
      pilihBotolDariLemarimu: "Select Perfume Bottle",
      jumlahSemprotan: "Number of Sprays",
      konteksAcaraPemakaian: "Occasion",
      suasanaHatiMood: "Mood",
      cuacaSaatDipakai: "Weather",
      mendapatPujianDariOrangLainHariIni: "Received a compliment today",
      catatanSingkatOpsional: "Quick Note (Optional)",
      cthDisemprotDiKemejaPutihTahan6Jam: "E.g. Sprayed on white shirt, lasted 6 hours...",
      simpanCatatanPemakaian: "Save Wear Log",
      decreaseSprays: 'Decrease sprays',
      increaseSprays: 'Add sprays',
    },
    lowBottle: {
      statusSisaBotolParfum: "Low bottle status",
      tandaiHabis: "Mark as finished",
    },
    productDetail: {
      kembaliKeKatalog: "Back to Catalog",
      kurasiIndependenSenstoria: "Independent Senstoria Curation",
      piramidaAroma: "Scent pyramid",
      strukturKomposisiNotesTigaBaris: "Three-Row Composition Structure",
      validasiKomunitas: "Community validation",
      ulasanPemakaiNyataVsKlaimResmiBrand: "Real Wearers vs Official Claims",
      klaimResmiBrand: "Official Brand Claims",
      helpfulCount: "{0} people found this helpful",
      hargaBelumTersedia: "Price not available",
      sumberMateriPeluncuranResmiBrand: "Source: Official brand launch material",
      dataPemakaiSenstoria: "Senstoria Wearer Data",
      ulasanKomunitas: "community reviews",
      ketahananNyataKulit: "Real skin longevity:",
      proyeksiAroma: "Sillage projection:",
      bersediaMembeliBotolPenuhKembali: "would repurchase full bottle",
      belumCukupUlasan: "Not enough reviews yet",
      memerlukanMinimal5UlasanTerpublikasiU: "Requires at least 5 published reviews to calculate community consensus aggregates.",
      evaluasiKomunitasIndependen: "Community evaluation",
      ulasanMultiKriteriaCeritaAroma: "Community Reviews & Scent Stories",
      dataKetahananNyataKulitJejakAromaDan: "Real skin wear, longevity consensus, and repurchase data from Senstoria community wearers.",
      tulisCerita: "Write Story",
      tulisUlasanParfumIni: "Write Review",
      rataRataKomunitas: "Average Rating",
      ulasan: "reviews",
      ketahananKulit: "Skin Longevity",
      konsensusIklimTropis: "Tropical consensus",
      jejakAromaSillage: "Sillage Projection",
      ramahRuangTertutupAc: "Indoor friendly",
      niatBeliUlang: "Repurchase Rate",
      pastiBeliLagi: "Would Repurchase",
      tingkatKepuasanTinggi: "High satisfaction rate",
      ulasanPengguna0: "USER REVIEWS ({0})",
      belumAdaUlasanTerperinciUntukWewangia: "No detailed reviews yet. Be the first to share your wear experience!",
      tulisUlasanPertama: "Write First Review",
      aromaSerupaDalamKeluarga0: "Similar Scents in {0}",
      aromaSerupaKosong0: "No other perfume in the {0} family in the catalog yet.",
      lihatSemuaDiKatalog: "View All in Catalog →",
      inWishlist: 'In Wishlist',
      addWishlist: 'Wishlist',
      inComparison: 'In Comparison',
      compareAction: 'Compare',
      shareScentTitle: 'Share Scent',
      readMore: 'Read More...',
      showLess: 'Show Less',
      tropicalClimate: 'Tropical Climate',
      heatScore: 'Score {0} / 5',
      buyShopeeMall: 'Buy on Shopee Mall',
      buyTokopediaOfficial: 'Buy on Tokopedia Official',
      repurchaseLabel: 'Repurchase:',
      repurchaseYes: 'Definitely Buy',
      repurchaseMaybe: 'Maybe',
      formatLabel: 'Format:',
      fullBottle: 'Full Bottle',
      decantFormat: 'Decant',
      addBottleTitle: 'Add {0} to Wardrobe',
      chooseSizeTitle: 'Choose a size',
      chooseSizeSubtitle: 'Bottle sizes available in the catalog',
      addBottleSubtitle: 'Record bottle volume, remaining liquid, and purchase price to calculate Scent DNA statistics',
      bottleAddedTitle: '✓ Bottle Successfully Added!',
      bottleAddedBody: 'Saved to your wardrobe collection shelf.',
      saveBottle: 'Save Bottle',
      shareScentHeading: 'SHARE SCENT',
      promoFreeNote: 'Free of paid promotion. We accept no payment to change this fragrance\u2019s score or ranking.',
      durabilityLabel: 'Longevity',
      projectionLabel: 'Projection / Sillage',
      tropicalGuideHeading: 'Wearing Guide for Indonesia\u2019s Tropical Climate',
      iklimTanpaData: 'No data',
      climateOutdoor: 'Outdoor / Daytime',
      climateOutdoorTip: 'Use 2–3 sprays on chest and nape pulse points so it does not turn heavy as you sweat.',
      climateOffice: 'Air-Conditioned Room / Office',
      climateOfficeTip: 'Enclosed-room-friendly sillage; the scent lasts softly 6–8 hours without distracting colleagues.',
      climateNight: 'Evening & Rainy Weather',
      climateNightTip: 'Woody and spicy base notes grow richer and warmer; spray on cotton clothing for extra longevity.',
      buyViaPartners: 'Buy Officially Through Trusted Marketplace Partners:',
      addToWardrobe: 'Add to My Wardrobe',
      reviewSillageLabel: 'Sillage:',
      addToBag: 'Add to Bag',
      addedToBag: 'Added to Bag.',
      furtherExploration: 'Further exploration',
      bottleStatusLabel: 'Bottle Status',
      linkCopied: 'Link Copied!',
      linkCopyFailed: 'Could not copy the link. Check clipboard permission and try again.',
      copyLinkSummary: 'Copy Link & Scent Summary',
      shareWhatsApp: 'Share to WhatsApp',
      prosLabel: '+ Pros:',
      consLabel: '- Cons:',
      projectionLevel: 'Level {0} / 4',
      pyramidBaseDuration: '3+ hrs (Lasting Trail)',
      pyramidHeartDuration: '15 min – 3 hrs (Main Character)',
      pyramidTopDuration: '0–15 min (First Impression)',
      pyramidTopLabel: 'Top Notes',
      pyramidHeartLabel: 'Heart Notes',
      pyramidBaseLabel: 'Base Notes',
      pyramidTopExplainer: 'The first notes you smell when you spray.',
      pyramidHeartExplainer: 'The heart of the scent, once the opening settles.',
      pyramidBaseExplainer: 'What lingers longest on skin.',
      scentCharacter: 'This perfume is: {0}',
      shareButton: 'Share',
      sizeGuideTitle: 'Bottle Size Guide',
      sizeGuideSubtitle: 'Three standard bottle sizes — choose what fits your needs.',
      sizeGuideLink: 'Size Guide',
      sizeGuide30Title: '30 ml — Small bottle',
      sizeGuide30Desc: 'Light and easy to carry; good for trying a new scent.',
      sizeGuide50Title: '50 ml — Standard size',
      sizeGuide50Desc: 'The common choice for everyday wear.',
      sizeGuide100Title: '100 ml — Large bottle',
      sizeGuide100Desc: 'For a scent that is already a favourite.',
      sizeGuideAvailable: 'Sizes you can choose for this perfume: {0}.',
      productDetailsTitle: 'View Product Details',
      detailRowConcentration: 'Concentration',
      detailRowSize: 'Reference size',
      detailRowPrice: 'Reference price',
      detailRowFamily: 'Fragrance family',
      detailRowOrigin: 'Origin',
      detailRowYear: 'Release year',
      detailRowBrandClaims: 'Brand claims',
      detailWriteReview: 'Write a Review',
      detailSearchPill: "Search",
      detailSearchAria: "Search the catalog",
      detailShareProduct: "Share Product",
      detailBagAria: "Bag, {0} items",
      detailGalleryLabel: "Product gallery",
      detailGalleryPhoto: "Product photo",
      detailGalleryNotes: "Scent notes panel",
      detailGallerySecondPhoto: "Second product photo",
      detailSlideOf: "Slide {0} of {1}",
      detailMainNotes: "Main Notes",
      detailAccordionNotes: "Scent Notes",
      detailAccordionAbout: "About",
      detailAccordionBuying: "Buying info",
      detailAccordionFaq: "FAQs",
      detailIntensityLabel: "Projection intensity",
      detailIntensityLevel1: "Soft",
      detailIntensityLevel2: "Moderate",
      detailIntensityLevel3: "Strong",
      detailIntensityLevel4: "Very strong",
      detailIntensityNoData: "No intensity data yet",
      detailLongevityExpected: "Expected longevity",
      detailLongevityNoData: "No longevity data yet",
      detailGenderRow: "Gender",
      detailBuyingFullSize: "Full-size bottles are bought through the official marketplace affiliate links (Shopee/Tokopedia) on this page — Senstoria does not sell full-size bottles directly.",
      detailBuyingDecant: "Try It First decants (5/10 ml) go into your Senstoria Bag so you can try a scent before committing to a full bottle.",
      detailBuyingGated: "Decant checkout is not open until payments are available; the Bag is currently only a summary of your picks, no payment is processed.",
      detailFaqQ1: "Does Senstoria sell full-size bottles?",
      detailFaqA1: "No. Full-size bottles are bought on the marketplace through affiliate links; price and availability follow the destination store.",
      detailFaqQ2: "Can I try before buying a full bottle?",
      detailFaqA2: "That is what Try It First 5/10 ml decants in the Bag are for. Their checkout opens once payments are available.",
      detailFaqQ3: "Where does the reference price come from?",
      detailFaqA3: "The reference price is recorded from the brand official source when available and shown as-is; when there is none, this page says it is not available.",
      detailYouMightLove: "You might love",
      detailYouMightLoveSub: "Ranked by shared fragrance family and notes in the published catalog.",
      detailYouMightLoveEmpty: "No other published perfume shares a family or notes with this scent yet.",
      detailLayeringTitle: "Layering suggestion",
      detailLayeringSub: "Suggested by the complementary-family rule of the Michael Edwards wheel (Floral pairs with Woody, Ambery pairs with Fresh) among scents that share notes — not a curation, try it on your skin first.",
      detailLayeringPair: "{0} + {1}",
      detailSharedNotes: "{0} shared notes",
      detailSizeNoData: "Size not available yet",
    },
    review: {
      tulisUlasanParfumKomunitas: "Write Fragrance Review",
      bantuSesamaPecintaAromaDenganDataPem: "Share real skin wear evaluation",
      ulasanMultiKriteriaTerverifikasi: "MULTI-CRITERIA VERIFIED REVIEW",
      ulasanBerhasilDipublikasikan: "Review Successfully Published!",
      terimaKasihAtasKontribusiObjektifmuUn: "Thank you for your valuable objective review.",
      parfumYangDiulas: "Selected Fragrance",
      skorKeseluruhanRating: "Overall Rating",
      luarBiasaMasterpiece: "Masterpiece",
      sangatBagus: "Very Good",
      lumayanStandar: "Average",
      diBawahEkspektasi: "Below Expectation",
      mengecewakan: "Disappointing",
      dayaTahanNyataKulitLongevity: "Real Skin Longevity",
      jejakAromaSillageProyeksi: "Sillage & Projection",
      formatYangKamuPakai: "Format Used",
      botolPenuhFullBottle: "Full Bottle",
      decantTravelSize510Ml: "Decant (5–10 ml)",
      sampleVial12Ml: "Sample Vial (1–2 ml)",
      niatBeliUlang: "Repurchase Intent",
      judulUlasan: "Review Headline",
      ringkasanKesanUtamamuMisalGurihDanHa: "Headline summary",
      ulasanLengkapWajib: "Review Details (Required)",
      ceritakanEvolusiAromaDariTopNotesHin: "Describe how the scent opens, evolves, and wears on your skin...",
      kelebihanPisahkanDenganKoma: "+ Pros (Comma separated)",
      kekuranganPisahkanDenganKoma: "- Cons (Comma separated)",
      kebijakanIntegritasUlasanmuAkanTerbit: "Integrity Policy: Your review will be published without commercial influence.",
      batal: "Cancel",
      kirimUlasanSekarang: "Submit Review",
      prosExamplePlaceholder: 'Office-friendly scent, sturdy bottle, lots of compliments',
      consExamplePlaceholder: 'Too sweet for hot midday, sprayer a bit stiff',
    },
    diaryView: {
      catatanAroma: "Scent Memory",
      bukuHarianAromaMemori: "Scent Diary & Journal",
      bukuHarianSemprotCeritaAroma: "Scent Diary & Memory Stories",
      catatSemprotan1TapOtomatisMengurangi: "Log daily wears with 1-tap auto volume decrement, craft scent memories with draft autosaving, and contribute honest multi-criteria evaluations.",
      tulisCerita: "Pen Story",
      tulisUlasanBaru: "Write Review",
      botolAktifDiLemari: "active bottles",
      pujianDiterima: "Compliments",
      pencatatanSpontan: "Spontaneous compliments",
      rotasiTeratas: "Top Signature",
      ceritaTersimpan: "Stories Penned",
      n1LogPemakaianHarian: "Daily wear",
      n2CeritaAromaMemori: "Stories",
      n3UlasanMultiKriteria: "Reviews",
      cariDiBukuHarianCerita: "Search diary and stories...",
      semuaParfum: "All Fragrances",
      aksiCepatPemakaian: "Quick Wear Logger",
      catatSemprotanHariIni: "Log Today's Scent",
      // Fase N10 (B1): "Today" + Archive in the wear log tab.
      todayHeading: 'Today',
      archiveHeading: 'Archive',
      noEntryToday: 'No entries today yet.',
      belumAdaBotolAktifDiLemariKoleksimu: "No active bottles in your library. Add a bottle to start logging wears.",
      bukaLemariKoleksi: "Open Library",
      semprotanBerhasilDicatatKeBukuHarian: "Wear logged! Volume automatically decremented.",
      pilihBotolYangDipakai: "Select Bottle",
      jumlahSemprotan: "Sprays Count",
      konteksAcara: "Occasion",
      cuacaRuangan: "Weather / Setting",
      dapatPujianCompliment1: "Got a compliment (+1)",
      catatanSingkatOpsionalMisalAromanyaTe: "Quick note (optional)",
      simpanKeBukuHarian05Ml: "Save to Diary (-0.5 ml)",
      riwayatSemprotTerkini: "Recent Wear History",
      belumAdaCatatanPemakaianYangCocokDen: "No wear logs matching your filter.",
      jadikanCerita: "Pen Story",
      bukaEditorDraft: "Open Draft →",
      abadikanMemoriCeritaAromamu: "Capture Your Scent Memories",
      aromaMemilikiKaitanPalingEratDenganM: "Fragrances are deeply intertwined with emotion and memory. Craft your personal olfactory memoir with real-time draft autosaving.",
      mulaiMenulisCerita: "Write Scent Story",
      pembuatCeritaAroma: "Scent Story Publisher",
      tulisCatatanMemoriOlfaktif: "Pen Scent Story",
      menyimpan: "Saving…",
      tersimpan: "Saved",
      parfumYangTerikatCeritaIni: "Fragrance Subject",
      judulCerita: "Story Title",
      contohHujanSoreDiKemangHangatnyaVani: "Story title",
      suasanaHati: "Mood",
      konteksAcara2: "Occasion",
      cuacaTempat: "Weather",
      kisahNarasiMemori: "Story Narrative",
      ceritakanSuasanaHariItuSiapaYangAda: "Narrate your memory...",
      tagMomenPisahkanKoma: "Tags (Comma separated)",
      buangDraft: "Discard Draft",
      publikasikanCerita: "Publish Story",
      linimasaCeritaMemoriAroma: "Scent Memory Timeline",
      belumAdaCeritaYangCocokDenganFilter: "No scent stories found.",
      evaluasiKomunitasIndependen: "Independent Reviews",
      ulasanMultiKriteriaTerverifikasi: "Multi-Criteria Reviews Hub",
      bebasSponsorKomersialDataKetahananNya: "Zero commercial bias. Real longevity, projection, and repurchase data from verified wearers.",
      belumAdaUlasanYangSesuaiDenganFilter: "No reviews match your filter.",
      catatSemprotanHariIni2: "Log Today's Wear",
          defaultStoryTitle: "Today’s Scent",
      storyLengthHint: "{0} characters (minimum 20 characters to publish)",
      deleteLogTitle: "Delete log",
      noDataYet: 'No data yet',
      wearLogCount: '{0} wear logs',
      storyCount: '{0} stories',
      reviewCount: '{0} reviews',
      deleteStoryTitle: 'Delete story',
      hapusCeritaJudul: 'Delete this story?',
      hapusCeritaIsiNama: 'Delete the story for “{0}”? This cannot be undone.',
      repurchaseLabel: 'Repurchase',
      repurchaseYes: '✓ Definitely Repurchase',
      repurchaseMaybe: 'Maybe',
      usageFormatLabel: 'Usage Format',
      fullBottle: 'Full Bottle',
      decantSample: 'Decant / Sample',
      prosLabel: '+ Pros:',
      consLabel: '- Cons:',
      skinLongevityLabel: 'Skin Longevity',
      quickLogHint: '-0.5 ml per log · 8-second undo',
      privateBadge: 'Private',
      tagPlaceholder: 'Kemang, Rain, Dusk, Date, Nostalgia',
},
    scentDna: {
      dataProfilScentDnaTidakValid: "Invalid Scent DNA profile data",
      distribusiKeluargaOlfaktifTidakDapatD: "Olfactive family distribution cannot be rendered because proportions are inconsistent (shares cannot be negative and must sum to exactly 100%).",
      dominasiScentDna: "Scent DNA Dominance",
      parfum: "perfumes",
      tambahkanMinimal3ParfumKeLemarimuUnt: "Add at least 3 fragrances to your library to activate Scent DNA analysis.",
      jelajahiKatalog: "Browse Catalog →",
      distribusiKeluargaOlfaktif: "Olfactive Family Distribution",
      lihatSebagaiTabelData: "View as data table",
      lihatSebagaiGrafikBatang: "View as bar chart",
      lihatTabel: "View as table",
      lihatGrafik: "View as chart",
      petaPoligonRadarPandanganSekunder: "Radar Polygon View (Secondary)",
      tabelDistribusiKeluargaScentDna: "Scent DNA Distribution Table",
      proporsi: "Share (%)",
      total: "Total",
      berdasarkan0Parfum: "Based on {0} perfumes",
      notesDominan: "Dominant notes: ",
      radarStyleCaption: 'Monochrome · 12% Fill',
    },
    finderView: {
      penikmatKebebasanAroma: "The Open Scent Explorer",
      kamuMemilikiHidungYangAdaptifDanSiap: "You possess an adaptable nose ready to explore across different olfactive families without prejudice.",
      penjelajahHutanHujanAlamSegar: "The Verdant & Forest Voyager",
      keseimbanganAntaraKesegaranSitrusYang: "Invigorating citrus freshness grounded in peaceful cedarwood and vetiver depths.",
      pencintaKehangatanSenjaNuansaManis: "The Twilight & Amber Connoisseur",
      aromaVanilaRempahEksotisDanResinHang: "Rich vanilla, comforting spices, and warm ambery resins grant you an inviting and magnetic presence.",
      pencintaHarmoniBotaniRomansaElegan: "The Botanical & Floral Romantic",
      kelopakMawarMelatiLembutDanPeonyMemb: "Sophisticated florals like tea roses, night jasmine, and peonies provide a timelessly graceful aura.",
      pencariKetenanganHerbalTehKontemporer: "The Zen & Aromatic Purist",
      lavenderSageTehHijauDanRempahSejukM: "Lavender, sage, green tea, and cool herbs provide unwavering focus, serenity, and crystalline poise.",
      kuratorAromaPersonal: "The Discerning Scent Curator",
      preferensimuMencerminkanPemilihanWewang: "Your preferences reflect a thoughtful selection tailored to mood, occasion, and tropical climate conditions.",
      ringkasanTasteProfileDisalinKePapanK: "Taste profile copied to clipboard!",
      tasteProfileBerhasilDisimpanKeProfil: "Taste profile saved to your account!",
      scentFinder6Dimensi: "6-Dimension Scent Finder",
      menghitungKecocokanAromamu: "Calculating Your Matches...",
      mencocokkanPreferensiDenganProfilWewan: "Matching preferences with objective fragrance profiles",
      kurasiTerkalibrasiSkor60: "Calibrated Curation (Score < 60%)",
      belumAdaKecocokanKuat: "No Strong Match Yet",
      kombinasiParameterYangSangatKetatMisa: "Highly strict parameter combinations (such as strict budget bounds paired with extreme longevity expectations or multiple avoided notes) limit fragrances meeting Senstoria’s curation threshold.",
      faktorPembatasTeridentifikasi: "Identified Limiting Factors:",
      sertakanParfumYangDimiliki: "Include Owned Perfumes",
      sesuaikanJawabanKuis: "Adjust Quiz Answers",
      hasilScentFinder6Dimensi: "6-Dimension Scent Finder Results",
      // Fase N10 (J-04): tie explanation — equal top scores.
      tieNote: 'Tie: {0} and {1} both scored {2}%. There is no winner — both match your answers equally, so the order above is not a ranking.',
      kurasiWewangianYangSungguhCocok: "Personalized Fragrance Matches",
      dihitungSecaraDeterministikBerdasarkan: "Calculated deterministically using objective 6-dimension taste matching against official perfume profiles. Free of commercial bias.",
      sertakanParfumYangSayaMiliki: "Include perfumes I own",
      hanyaBrandLokal: "✓ Local Brands Only",
      semuaAsalBrand: "All Brand Origins",
      ubahPreferensi: "Retake Quiz",
      profilSeleraAroma: "Taste Profile Archetype",
      pencintaAroma: "Fragrance Enthusiast",
      tersalin: "Copied!",
      salinProfil: "Copy Profile",
      tersimpan: "Saved!",
      simpanKeAkun: "Save to Profile",
      rekomendasiUtama: "Top Recommendation",
      kecocokanSangatTinggi: "Very High Match",
      kecocokanBagus: "Good Match",
      rincian6DimensiKecocokanScoringBreakd: "6-Dimension Match Breakdown:",
      jumlahPoinDimensiSamaPersisDenganSko: "Dimension points + adjustment = total score",
      penyesuaianBuktiKalibrasiAdjustment: "Calibration Adjustment:",
      karakterPiramidaNotes: "Notes Pyramid Character:",
      mengapaCocokUntukmuGroundedEvidence: "Why It Fits Your Profile",
      kemungkinanKurangCocokWeakestDimension: "Possible Mismatch (Weakest Dimension)",
      catatanIniDihitungSecaraDinamisDariD: "Computed dynamically from the lowest-scoring dimension to safeguard against blind-buy disappointment.",
      diWishlist: "Wishlisted",
      simpanWishlist: "Add to Wishlist",
      diKomparasi: "Compared",
      lihatDetailSpecs: "View Full Specs",
      beliResmiDiShopeeMall: "Buy Official on Shopee",
      alternatifTerkualifikasi: "Qualified Alternatives",
      pilihanAlternatifYangMemenuhiStandar: "Qualified Alternative Recommendations",
      disesuaikanDenganPreferensiBelanjaSpes: "Tailored to shopping intent",
      kurasiAlternatif: "Alternative Selections",
      koleksiRekomendasiTeratasLainnya: "Other Highly Matched Fragrances",
      pilihan: "Rank",
      tutupRincian6d: "▲ Hide 6D Breakdown",
      rincianSkor6Dimensi: "▼ 6D Match Breakdown",
      pertanyaan0Dari7: "Question {0} of 7",
      keluargaAromaApaYangPalingMenarikBag: "Which scent families appeal to you most?",
      pilihSatuAtauLebihKategoriAtauPilih: "Select one or more, or choose \"Not Sure\" for open exploration.",
      diManaKamuPalingSeringMemakaiParfum: "Where will you wear this fragrance most?",
      suhuDanKelembapanIndonesiaSangatMemen: "Tropical humidity strongly dictates perfume performance.",
      untukMomenApaKamuMencariParfumIni: "What occasion are you shopping for?",
      mencocokkanKesantunanProyeksiDanKonsen: "Matches occasions stated by the brand for this perfume.",
      berapaLamaKetahananAromaYangKamuButu: "How long should the scent last?",
      ekspektasiRealistisMembantuMencocokkan: "Helps match EDT, EDP, or Extrait concentrations.",
      apaPreferensiEkspresiGenderUntukAroma: "What is your gender expression preference?",
      membantuMenyaringNuansaAromaMaskulinF: "Helps focus on masculine, feminine, or universal unisex facets.",
      berapaRentangAnggaranYangKamuSiapkan: "What is your budget tier?",
      senstoriaMenampilkanHargaReferensiResm: "Official transparent reference pricing.",
      adakahKarakteristikAromaYangInginKamu: "Any notes or traits you want to avoid?",
      karakteristikYangDipilihAkanDiberiPen: "Selected traits receive a penalty to prevent blind-buy regret.",
      lewatiKuisLihatHasil: "Skip Quiz & View Results",
      selesaiHitungRekomendasi: "Finish & Calculate Matches",
      pertanyaanBerikutnya: "Next Question",
      climateLabel: 'Climate:',
      climateOutdoor: 'Tropical Outdoors',
      climateIndoor: 'Air-Conditioned Room',
      climateEvening: 'Evening / Cold Weather',
      flexible: 'Flexible',
      occasionLabel: 'Occasion:',
      occasionOffice: 'Office / Daily',
      occasionDating: 'Dating / Casual',
      occasionFormal: 'Party / Formal',
      occasionSport: 'Sports',
      longevityLabel: 'Longevity:',
      longevityLight: '3–5 Hours',
      longevityModerate: '6–8 Hours',
      longevityLong: '8–12+ Hours',
      budgetLabel: 'Budget:',
      noDataFit: 'No Data',
      anyFit: 'Any',
      saveWishlistTitle: 'Save to Wishlist',
      detailSpecs: 'Detail Specs →',
      matchScore: 'Match Score',
      adjustmentLabel: 'Adjustment:',
      dimensionFitLabel: 'Dimension fit',
      fitExplanation: 'Dimension points + adjustment = total score. % shows dimension fit, not a points derivative.',
      savedAnswersNote: 'Saved answers from a previous visit were loaded. Press Start over to delete them.',
      savedAnswersWarning: 'These results use saved answers from a previous visit.',
      startOver: 'Start over',
      skippedRunNote: 'These results use Flexible/Free defaults (quiz skipped), not saved answers.',
      noAdjustmentNote: 'No adjustment: dimension points already equal the total score.',
      budgetConstraintNote: 'A budget under Rp 250,000 limits availability of high Extrait/EDP concentrations.',
      avoidancePenaltyNote: 'Avoided notes ({0} filters) trigger a scoring penalty.',
      ownedExcludedNote: '{0} perfumes in your Library are currently excluded from search results.',
      longevityTip: 'An 8+ hour longevity target generally requires heavier ambery/woody base notes.',
      calibrationCapNote: '(Calibration cap max 96%)',
      runnersUpCount: '{0} fragrances with high match scores',
      radarCaption: 'Family mix of the perfumes shown above, calculated from the current Finder results.',
      loadingRadar: 'Loading radar visualization…',
      pyramidTopShort: 'Top:',
      pyramidHeartShort: 'Heart:',
      pyramidBaseShort: 'Base:',
    },
    tryItFirstView: {
      kicker: 'TRY IT FIRST',
      title: 'Try Before You Decide',
      subtitle: 'Register your interest for 5 ml or 10 ml decants from catalog perfumes. Email confirmation is required for your interest to count.',
      pillar1Title: 'Register Interest',
      pillar1Body: 'Choose the perfume and decant size you are interested in.',
      pillar2Title: 'Confirm by Email',
      pillar2Body: 'Click the confirmation link in your email for your interest to count.',
      pillar3Title: 'News When a Batch Opens',
      pillar3Body: 'We notify you through your registered contact when a batch opens.',
      notesLabel: 'Key notes:',
      priceNote: 'Prices announced at launch.',
      detailButton: 'View Detail',
      tabListLabel: 'Try It First categories',
      tabFeed: 'Feed',
      tabInStock: 'In Stock',
      tabUpcoming: 'Upcoming',
      searchPlaceholder: 'Search decant, brand, or notes…',
      filterListLabel: 'Decant status filter',
      filterAll: 'All Decant',
      filterInStock: 'In-Stock',
      filterUpcoming: 'Upcoming',
      dummyBadge: 'Dummy',
      sizeLabel: 'Decant {0} ml',
      buyButton: 'Buy',
      preOrderButton: 'Pre-Order',
      dummyBuyNotice: 'This is a dummy preview card — decant checkout is not available yet, so no purchase, order, or stock was created by this button.',
      dummyPreOrderNotice: 'This is a dummy preview card — decant pre-order is not available yet, so no order or queue entry was created by this button.',
      decantCount: '{0} dummy decants shown',
      emptyResult: 'No dummy decant matches this search or filter.',
      emptyResultTitle: 'No decant matches.',
      emptyResultCta: 'Clear filter',
      clearLabel: 'Clear',
      // Fase N9 (P4): size segment + decant cart (statement of intent).
      addToCart: 'Add to Bag',
      cartButton: 'Bag',
      cartButtonAria: 'Open decant Bag',
      cartCountAria: '{0} decants in Bag',
      quantitySheetTitle: 'Quantity — {0}',
      quantitySheetSubtitle: 'Choose how many decants. This bag is a statement of intent — not an order.',
      quantityLabel: 'Quantity',
      removeFromCart: 'Remove',
      doneButton: 'Done',
      inCartLabel: 'In Bag',
    },
    // Fase N9 (P4): decant Bag screen.
    decantCartView: {
      title: 'Bag',
      subtitle: 'Decants you marked. Prices announced at launch — this bag is a statement of intent, not an order.',
      backLabel: 'Back',
      backToTryItFirst: 'Back to Try It First',
      emptyTitle: 'Your bag is still empty.',
      emptyBody: 'No decants marked yet. Browse Try It First and add decants to your Bag.',
      exploreTryItFirst: 'Browse Try It First',
      priceNote: 'Prices announced at launch.',
      intentNote: 'This bag is a statement of intent — not an order. No checkout, payment, or total here.',
      sizeLabel: 'Decant {0} ml',
      quantityLabel: 'Quantity: {0}',
      removeLabel: 'Remove from Bag',
    },
    bagView: {
      title: 'Bag',
      subtitle: 'Full-size bottles you picked. Prices already include tax.',
      backLabel: 'Back',
      backToCatalog: 'Back to Catalog',
      emptyTitle: 'Your bag is empty.',
      emptyBody: 'No full-size bottles in your Bag yet. Browse the Catalog and add a perfume to your Bag.',
      exploreCatalog: 'Browse Catalog',
      sizeLabel: '{0} ml',
      quantityLabel: 'Quantity: {0}',
      removeLabel: 'Remove from Bag',
      promoTitle: 'Have a Promo Code?',
      promoPlaceholder: 'Enter promo code',
      promoApply: 'Apply',
      promoApplied: 'Code {0} applied.',
      promoNotFound: 'Code not found.',
      promoRemove: 'Remove code',
      deliveryTitle: 'Delivery',
      deliveryNotSet: 'Set delivery',
      deliveryEstimate: 'Estimated {0}–{1} working days',
      subtotalLabel: 'Subtotal',
      deliveryLabel: 'Delivery',
      deliveryPending: 'Calculated later',
      taxIncludedLabel: 'Tax (included)',
      taxIncludedNote: 'Prices already include tax.',
      totalLabel: 'Total',
      totalPendingNote: 'The final total appears once delivery is calculated.',
      checkoutButton: 'Checkout',
      doneButton: 'Done',
    },
    checkoutView: {
      title: 'Checkout',
      backToBag: 'Back to Bag',
      signInRequired: 'Sign in to check out.',
      signInRequiredBody: 'Orders are tied to your account, so checkout needs one. Your Bag stays saved on this device.',
      signInButton: 'Sign In',
      addressTitle: 'Shipping address',
      recipientName: 'Recipient name',
      recipientNamePlaceholder: 'Full name of recipient',
      phone: 'Phone number',
      phonePlaceholder: '08xxxxxxxxxx',
      address: 'Full address',
      addressPlaceholder: 'Street, house number, RT/RW, district',
      city: 'City',
      cityPlaceholder: 'City / Regency',
      postalCode: 'Postal code',
      postalCodePlaceholder: '5 digits',
      courierTitle: 'Courier',
      courierJne: 'JNE',
      courierJnt: 'J&T',
      methodTitle: 'Delivery service',
      methodStandard: 'Standard',
      methodExpress: 'Express',
      estimateLabel: 'Estimated {0}–{1} working days',
      paymentTitle: 'Payment',
      paymentMethodsNote: 'QRIS, bank virtual account, e-wallets, and cards — processed securely via Midtrans.',
      paymentNotActive: 'Midtrans payment is not active yet',
      paymentNotActiveBody: 'We have not opened payments yet. No order was created and nothing was charged — try again once payment is active.',
      shippingNotActive: 'Delivery cost cannot be calculated yet',
      shippingNotActiveBody: 'Live delivery rates are not connected. We never guess delivery costs — checkout opens once rates are available.',
      promoTitle: 'Promo Code',
      promoPlaceholder: 'Enter promo code',
      promoApply: 'Apply',
      promoApplied: 'Code {0} applied.',
      promoNotFound: 'Code not found.',
      summaryTitle: 'Summary',
      subtotalLabel: 'Subtotal',
      discountLabel: 'Discount',
      deliveryLabel: 'Delivery',
      deliveryPending: 'Calculated later',
      taxIncludedLabel: 'Tax (included)',
      totalLabel: 'Total',
      billingTitle: 'Billing address',
      billingSameAsShipping: 'Same as shipping address',
      submitButton: 'Send Payment',
      submitting: 'Processing…',
      paymentPending: 'Your payment is still pending. The order is saved as New — continue paying from the Orders screen.',
      paymentFailed: 'Payment failed. The order is saved as New — try again from the Orders screen.',
      paymentClosed: 'Payment was closed before finishing. The order is saved as New — continue from the Orders screen.',
      orderFailed: 'The order could not be created. Try again.',
      successTitle: 'Thank You for Your Order',
      successBody: 'Your payment was received. We will contact you if your order status changes.',
      orderNumberLabel: 'Order no.',
      confirmationEmailNote: 'Order confirmation sent to {0}.',
      viewOrders: 'View or Manage Orders',
      saveReceipt: 'Save Receipt',
      returnPolicyNote: 'Returns only for damaged/wrong items, within 7 days of delivery.',
      fieldRequired: 'Complete the marked fields.',
    },
    // Fase N13 (P11): opt-in story sharing — sheet + Journal card.
    shareStory: {
      shareButton: 'Share this story',
      sharedBadge: 'Shared',
      copyLink: 'Copy link',
      linkCopied: 'Link copied.',
      linkCopyFailed: 'Could not copy the link. Try again.',
      stopSharing: 'Stop sharing',
      stopSharingTitle: 'Stop sharing this story?',
      stopSharingBody: 'The shared link will stop working right away — anyone who opens it will no longer be able to read this story.',
      stopSharingConfirm: 'Stop sharing',
      cancel: 'Cancel',
      shared: 'Story shared.',
      shareFailed: 'Could not share the story. Try again.',
      stopShared: 'The story is no longer shared.',
      stopFailed: 'Could not stop sharing. Try again.',
      sheetTitle: 'Share this story',
      sheetIntro: 'Anyone with the link can read this story — no account needed. The link can be forwarded to anyone; we do not know who opens it.',
      sheetShowsLabel: 'What is shared:',
      sheetNameShown: 'Your name is shown: {0}',
      sheetNameHidden: 'Your name is not shown (Private visibility).',
      sheetJournalNote: 'The rest of your Journal stays private — only this story is shared.',
      shareAction: 'Share',
      sharing: 'Sharing…',
    },
    // Fase N13 (P11): public page /s/<token>.
    sharedStoryView: {
      kicker: 'A shared story',
      byAnonymous: 'Someone',
      byAuthor: 'by {0}',
      honestyNote: 'This story was shared by its owner. These are the owner’s words, not a Senstoria recommendation or endorsement.',
      reportButton: 'Report this story',
      reportConfirmTitle: 'Report this story?',
      reportConfirmBody: 'Your report helps us review this story. The link stays active until an admin reviews it.',
      reportConfirm: 'Report',
      reportReceived: 'Report received. Thank you.',
      reportFailed: 'Could not send the report. Try again.',
      backHome: 'Back to senstoria.app',
      notFoundTitle: 'This story was not found',
      notFoundBody: 'The link may be mistyped, or this story was never shared.',
      revokedTitle: 'This link is no longer active',
      revokedBody: 'The story owner has stopped sharing it.',
      loadErrorTitle: 'The story could not be loaded',
      loadErrorBody: 'Check your connection and try again.',
      loading: 'Loading story…',
    },

    finderQuiz: {
      steps: [
        {
          "kicker": "Dimension 1: Notes & Family (25 Points Weight)",
          "options": [
            {
              "id": "Woody",
              "label": "Woody (Wood & Forest)",
              "desc": "Sandalwood, cedarwood, warm vetiver, calm & commanding."
            },
            {
              "id": "Fresh",
              "label": "Fresh / Citrus & Aquatic",
              "desc": "Bergamot, fresh citrus, sea air, clean & energizing."
            },
            {
              "id": "Floral",
              "label": "Floral (Flower Petals)",
              "desc": "Rose, jasmine, peony, graceful, romantic & friendly."
            },
            {
              "id": "Amber",
              "label": "Spiced Amber",
              "desc": "Ambery resins, cardamom, cinnamon, warm & exotic."
            },
            {
              "id": "Aromatic",
              "label": "Aromatic & Herbal",
              "desc": "Lavender, sage, mint, green tea, cool & calming."
            },
            {
              "id": "not_sure",
              "label": "Not Sure / Open",
              "desc": "Recommend the best scent without family constraints."
            }
          ]
        },
        {
          "kicker": "Dimension 2: Tropical Climate (20 Points Weight)",
          "options": [
            {
              "id": "outdoor_hot",
              "label": "Outdoor / Hot Tropical Midday",
              "desc": "A sweat-resistant formula that stays comfortable under harsh sun."
            },
            {
              "id": "indoor_ac",
              "label": "Air-Conditioned Room All Day (Office / Campus)",
              "desc": "Stable, cool temperature — suits a polite, moderate-projection scent."
            },
            {
              "id": "evening_cool",
              "label": "Evening / Dates & Cool Weather",
              "desc": "Suits sweeter, deeper, warmer scents with a stronger trail."
            },
            {
              "id": "flexible",
              "label": "Flexible / Versatile for Any Situation",
              "desc": "An adaptive scent that transitions smoothly from office mornings to relaxed evenings."
            }
          ]
        },
        {
          "kicker": "Dimension 3: Occasion & Setting (20 Points Weight)",
          "options": [
            {
              "id": "daily_office",
              "label": "Workspace / Daily Office & Campus",
              "desc": "Neat, polite, clean, and never invading colleagues’ personal space."
            },
            {
              "id": "casual_dating",
              "label": "Dates, Casual Hangouts & Afternoon/Evening",
              "desc": "An alluring, intimate, friendly scent with magnetic appeal."
            },
            {
              "id": "formal_evening",
              "label": "Parties, Galas & Formal Special Moments",
              "desc": "Rich concentration, bold character, radiating elegant authority."
            },
            {
              "id": "outdoor_sport",
              "label": "Sports & Active Outdoor Activities",
              "desc": "A fresh, energetic scent that stays clean even mixed with sweat."
            },
            {
              "id": "flexible",
              "label": "Flexible / Versatile for Any Moment",
              "desc": "No limiting data — find a fragrance that adapts across situations."
            }
          ]
        },
        {
          "kicker": "Dimension 4: Skin Longevity (15 Points Weight)",
          "options": [
            {
              "id": "light",
              "label": "3–5 Hours (Light & Quick to Switch)",
              "desc": "Suits sports or relaxing without committing to a scent all day."
            },
            {
              "id": "moderate",
              "label": "6–8 Hours (Standard Full Workday)",
              "desc": "Spray in the morning and it still lingers until the afternoon commute home."
            },
            {
              "id": "long",
              "label": "8–12+ Hours (Extra-Long Staying Power)",
              "desc": "A rich concentration that lasts into the night, even after a shower."
            },
            {
              "id": "not_sure",
              "label": "Not Sure / Flexible",
              "desc": "Focus on the beauty of the scent; I’m happy to re-spray if needed."
            }
          ]
        },
        {
          "kicker": "Dimension 5: Gender Expression (10 Points Weight)",
          "options": [
            {
              "id": "unisex",
              "label": "Neutral / Unisex (Universal Scent)",
              "desc": "A modern balance without gender barriers, effortlessly worn by anyone."
            },
            {
              "id": "masculine",
              "label": "Masculine (Bold, Fresh Woody or Spiced Scent)",
              "desc": "Dominated by woody, vetiver, sharp citrus, or commanding aromatic nuances."
            },
            {
              "id": "feminine",
              "label": "Feminine (Sweet, Graceful Floral or Fruity Scent)",
              "desc": "Dominated by rose petals, jasmine, fresh sweet fruit, or soft vanilla."
            },
            {
              "id": "any",
              "label": "Open / No Gender Limits",
              "desc": "Focus on the beauty of the composition without limiting gender labels."
            }
          ]
        },
        {
          "kicker": "Dimension 6: Budget Fit (10 Points Weight)",
          "options": [
            {
              "id": "budget",
              "label": "Affordable (< Rp 250,000)",
              "desc": "High-value budget picks for relaxed daily wear."
            },
            {
              "id": "mid",
              "label": "Mid-Range (Rp 250,000 – Rp 600,000)",
              "desc": "The most popular meeting point of local artisanal quality and entry-level designers."
            },
            {
              "id": "premium",
              "label": "Premium / Niche (> Rp 600,000)",
              "desc": "Rare, high-quality raw materials, independent artisans, and luxury designers."
            },
            {
              "id": "flexible",
              "label": "Flexible / Any Price Range",
              "desc": "Recommend whatever fits my nose and taste."
            }
          ]
        },
        {
          "kicker": "Restrictions & Scoring Penalty (-20 Points)",
          "options": [
            {
              "id": "overly_sweet",
              "label": "Overly Sweet / Cloying",
              "desc": "Avoid thick caramel or sugary scents that feel dizzying in hot weather."
            },
            {
              "id": "heavy_smoke_oud",
              "label": "Heavy Smoke / Incense & Strong Oud",
              "desc": "Avoid dense burnt-wood, heavy incense resin, or piercing dark scents."
            },
            {
              "id": "sharp_white_floral",
              "label": "Sharp White Floral (Strong Tuberose / Jasmine)",
              "desc": "Avoid tuberose or jasmine that smells too sharp on the nose."
            },
            {
              "id": "none",
              "label": "No Restrictions (I’m Open to Trying Everything)",
              "desc": "No penalty — full exploration of the entire fragrance spectrum."
            }
          ]
        }
      ]
    },

    diaryOptions: {
      "moods": [
        {
          "value": "Percaya Diri",
          "label": "Confident"
        },
        {
          "value": "Santai & Tenang",
          "label": "Relaxed & Calm"
        },
        {
          "value": "Romantis",
          "label": "Romantic"
        },
        {
          "value": "Fokus & Produktif",
          "label": "Focused & Productive"
        },
        {
          "value": "Segar & Berenergi",
          "label": "Fresh & Energized"
        },
        {
          "value": "Mewah & Elegan",
          "label": "Luxurious & Elegant"
        },
        {
          "value": "Nostalgia",
          "label": "Nostalgic"
        }
      ],
      "occasions": [
        {
          "value": "Kantor / Kerja",
          "label": "Office / Work"
        },
        {
          "value": "Kencan Romantis",
          "label": "Romantic Date"
        },
        {
          "value": "Nongkrong Santai / Kafe",
          "label": "Casual Hangout / Café"
        },
        {
          "value": "Acara Formal / Resepsi",
          "label": "Formal Event / Reception"
        },
        {
          "value": "Olahraga / Outdoor",
          "label": "Sports / Outdoors"
        },
        {
          "value": "Malam Hari / Pesta",
          "label": "Night Out / Party"
        },
        {
          "value": "Istirahat di Rumah",
          "label": "Resting at Home"
        }
      ],
      "weathers": [
        {
          "value": "Panas Terik Khatulistiwa",
          "label": "Scorching Equatorial Heat"
        },
        {
          "value": "Ruang Ber-AC Seharian",
          "label": "Air-Conditioned Room All Day"
        },
        {
          "value": "Hujan Sejuk Sore Hari",
          "label": "Cool Rainy Afternoon"
        },
        {
          "value": "Lembap Tropis Hangat",
          "label": "Warm Tropical Humidity"
        },
        {
          "value": "Malam Angin Semilir",
          "label": "Breezy Night"
        }
      ],
      "sprayCounts": [
        {
          "count": 1,
          "label": "1–2 (Light)"
        },
        {
          "count": 3,
          "label": "3–4 (Standard)"
        },
        {
          "count": 5,
          "label": "5+ (Full)"
        }
      ]
    },
    logWearOptions: {
      "occasions": [
        {
          "value": "Kantor / Kerja",
          "label": "Office / Work"
        },
        {
          "value": "Kencan Santai",
          "label": "Casual Date"
        },
        {
          "value": "Formal / Acara",
          "label": "Formal / Event"
        },
        {
          "value": "Olahraga / Aktif",
          "label": "Sports / Active"
        },
        {
          "value": "Santai di Rumah",
          "label": "Relaxing at Home"
        },
        {
          "value": "Pesta / Malam",
          "label": "Party / Night"
        }
      ],
      "moods": [
        {
          "value": "Percaya Diri",
          "label": "Confident"
        },
        {
          "value": "Tenang & Nyaman",
          "label": "Calm & Comfortable"
        },
        {
          "value": "Segar & Berenergi",
          "label": "Fresh & Energized"
        },
        {
          "value": "Misterius & Elegan",
          "label": "Mysterious & Elegant"
        },
        {
          "value": "Hangat & Nostalgia",
          "label": "Warm & Nostalgic"
        }
      ],
      "weathers": [
        {
          "value": "Panas Terik Tropis",
          "label": "Scorching Tropical Heat"
        },
        {
          "value": "Hujan Lembap",
          "label": "Humid Rain"
        },
        {
          "value": "Ruang Ber-AC",
          "label": "Air-Conditioned Room"
        },
        {
          "value": "Malam Sejuk",
          "label": "Cool Night"
        }
      ]
    },
    reviewOptions: {
      "longevityBands": [
        {
          "value": "1–3 Jam (Sangat Singkat)",
          "label": "1–3 Hours (Very Brief)"
        },
        {
          "value": "4–6 Jam (Moderat)",
          "label": "4–6 Hours (Moderate)"
        },
        {
          "value": "7–9 Jam (Tahan Lama)",
          "label": "7–9 Hours (Long-Lasting)"
        },
        {
          "value": "10+ Jam (Sangat Tahan Lama)",
          "label": "10+ Hours (Very Long-Lasting)"
        }
      ],
      "sillage": [
        {
          "value": "intimate",
          "label": "Intimate (Skin Only)",
          "desc": "Only noticeable at a very close distance"
        },
        {
          "value": "moderate",
          "label": "Moderate (Arm’s Length)",
          "desc": "Noticeable by people around you without intruding"
        },
        {
          "value": "strong",
          "label": "Strong (Room Radius)",
          "desc": "Leaves a clear scent trail in the room"
        }
      ],
      "repurchase": [
        {
          "value": "yes_definitely",
          "label": "Definitely Repurchase"
        },
        {
          "value": "maybe",
          "label": "Maybe / Needs Consideration"
        },
        {
          "value": "never",
          "label": "Will Not Repurchase"
        }
      ]
    },
}
};

export function formatCurrency(amount: number, locale: Locale = 'id'): string {
  if (locale === 'id') {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  }
  return `Rp ${amount.toLocaleString('en-US')}`;
}

/**
 * Render an optional 1–5 score (e.g. heat_suitability) or an honest NoData
 * label when the value is absent. Never interpolates `undefined`: published
 * canonical rows legitimately omit fields the brand does not state, so an
 * unguarded `${value}/5` would render "undefined/5" on the detail page.
 */
export function formatScoreOutOfFive(value: number | undefined | null, noDataLabel: string): string {
  return value != null ? `${value}/5` : noDataLabel;
}

/**
 * Render a reference price or an honest NoData label when the price is
 * absent, zero, or not finite. A zero price must never render as "Rp 0"
 * (it reads as "free"); use the same NoData convention as
 * formatScoreOutOfFive.
 */
export function formatPriceOrNoData(
  amount: number | undefined | null,
  noDataLabel: string,
  locale: Locale = 'id',
): string {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return noDataLabel;
  return formatCurrency(amount, locale);
}

export function formatDate(date: string | Date, locale: Locale): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Fase N4 (D5 / J-12): format tanggal cek harga resmi dari seed
 * ('2026-10-30') menjadi '30 Okt 2026' (id) / 'Oct 30, 2026' (en).
 * Tanggal di-parse manual menjadi tanggal lokal — `new Date('2026-10-30')`
 * adalah tengah malam UTC dan akan bergeser sehari di zona waktu barat,
 * sehingga tidak boleh dipakai langsung untuk tanggal kalender seed.
 * Input yang bukan ISO YYYY-MM-DD dikembalikan apa adanya (jujur, bukan
 * ditebak).
 */
export function formatCheckedDate(isoDate: string, locale: Locale): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!m) return isoDate;
  const month = Number(m[2]);
  if (month < 1 || month > 12) return isoDate;
  return formatDate(new Date(Number(m[1]), month - 1, Number(m[3])), locale);
}

/**
 * Fill positional `{0}`, `{1}`, ... placeholders in a resource template.
 * Used by strings extracted from template literals whose two locale branches
 * interpolate the same expressions (e.g. counts, names). Older resource
 * templates that use named `{name}` placeholders keep their existing
 * `.replace('{name}', ...)` call sites; do not mix the two conventions.
 */
export function fmt(template: string, ...values: unknown[]): string {
  let out = template;
  values.forEach((value, i) => {
    out = out.split(`{${i}}`).join(String(value));
  });
  return out;
}

/**
 * Localised label for a stored option value (mood / occasion / weather /
 * longevity band). Stored values are the Indonesian strings, identical in
 * both locales, so lookups work for logs written in either locale. Unknown
 * or legacy values fall back to the raw stored value, never blank.
 */
export function optionLabel(options: LabeledOption[], value: string | undefined | null): string {
  if (!value) return '';
  return options.find((o) => o.value === value)?.label ?? value;
}
