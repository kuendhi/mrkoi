/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import { clickThrottle, inquiryThrottle, loginThrottle, verifyThrottle } from '#start/limiter'
import router from '@adonisjs/core/services/router'

const HomeController = () => import('#controllers/home_controller')
const HealthController = () => import('#controllers/health_controller')
const KoiController = () => import('#controllers/koi_controller')
const OgImageController = () => import('#controllers/og_image_controller')
const ProductsController = () => import('#controllers/products_controller')
const ChampionsController = () => import('#controllers/champions_controller')
const ReadyChampionsController = () => import('#controllers/ready_champions_controller')
const PagesController = () => import('#controllers/pages_controller')
const InquiryController = () => import('#controllers/inquiry_controller')
const SearchController = () => import('#controllers/search_controller')
const ClickController = () => import('#controllers/click_controller')

router.get('/', [HomeController, 'index']).as('home')
router.get('/api/live-version', [HomeController, 'liveVersion']).as('home.live_version')
router.post('/api/item-click', [ClickController, 'store']).use(clickThrottle).as('api.item_click')
router.get('/available-koi', [KoiController, 'index']).as('koi.index')
router.get('/api/available-koi', [KoiController, 'catalogJson']).as('koi.json')
router.get('/koi/:slug', [KoiController, 'show']).as('koi.show')
router.get('/og-image/koi/:slug', [OgImageController, 'koi']).as('og.koi')
router.get('/og-image/produk/:slug', [OgImageController, 'product']).as('og.product')
router.get('/produk', [ProductsController, 'index']).as('products.index')
router.get('/produk/:slug', [ProductsController, 'show']).as('products.show')
router.get('/champions', [ChampionsController, 'index']).as('champions.index')
router.get('/ready-for-champion', [ReadyChampionsController, 'index']).as('ready_champions.index')
router.get('/about', [PagesController, 'about']).as('pages.about')
router.get('/api/about-photos', [PagesController, 'aboutPhotos']).as('pages.about_photos')
router.get('/contact', [PagesController, 'contact']).as('pages.contact')
router.get('/inquiry', [InquiryController, 'index']).as('inquiry.index')
router
  .post('/inquiry/verify', [InquiryController, 'verify'])
  .use(verifyThrottle)
  .as('inquiry.verify')
router.post('/inquiries', [InquiryController, 'store']).use(inquiryThrottle).as('inquiries.store')
router.get('/search', [SearchController, 'index']).as('search.index')
router.get('/api/search', [SearchController, 'searchJson']).as('search.json')
router.get('/sitemap.xml', [PagesController, 'sitemap']).as('sitemap')
router.get('/robots.txt', [PagesController, 'robots']).as('robots')
router.get('/health', [HealthController, 'index']).as('health')

router
  .group(() => {
    router.get('/admin/login', [controllers.Session, 'create']).as('session.create')
    router
      .post('/admin/login', [controllers.Session, 'store'])
      .use(loginThrottle)
      .as('session.store')
  })
  .use(middleware.guest())

const AdminDashboardController = () => import('#controllers/admin/dashboard_controller')
const AdminKoiController = () => import('#controllers/admin/koi_controller')
const AdminProductsController = () => import('#controllers/admin/products_controller')
const AdminMasterController = () => import('#controllers/admin/master_controller')
const AdminTransactionsController = () => import('#controllers/admin/transactions_controller')

router
  .group(() => {
    router.get('/admin', [AdminDashboardController, 'index']).as('dashboard')
    router.post('/admin/logout', [controllers.Session, 'destroy']).as('session.destroy')

    router.get('/admin/koi', [AdminKoiController, 'index']).as('admin.koi.index')
    router.get('/admin/koi/create', [AdminKoiController, 'create']).as('admin.koi.create')
    router.post('/admin/koi', [AdminKoiController, 'store']).as('admin.koi.store')
    router.get('/admin/koi/:id/edit', [AdminKoiController, 'edit']).as('admin.koi.edit')
    router.post('/admin/koi/:id', [AdminKoiController, 'update']).as('admin.koi.update')
    router.post('/admin/koi/:id/status', [AdminKoiController, 'quickStatus']).as('admin.koi.status')
    router
      .post('/admin/koi/:id/featured', [AdminKoiController, 'toggleFeatured'])
      .as('admin.koi.featured')
    router
      .post('/admin/koi/:id/duplicate', [AdminKoiController, 'duplicate'])
      .as('admin.koi.duplicate')
    router.delete('/admin/koi/:id', [AdminKoiController, 'destroy']).as('admin.koi.destroy')
    router
      .post('/admin/koi/:id/media', [AdminKoiController, 'uploadMedia'])
      .as('admin.koi.media.store')
    router
      .post('/admin/koi/:id/media/:mediaId/primary', [AdminKoiController, 'setPrimaryMedia'])
      .as('admin.koi.media.primary')
    router
      .delete('/admin/koi/:id/media/:mediaId', [AdminKoiController, 'deleteMedia'])
      .as('admin.koi.media.destroy')

    router.get('/admin/products', [AdminProductsController, 'index']).as('admin.products.index')
    router
      .get('/admin/products/create', [AdminProductsController, 'create'])
      .as('admin.products.create')
    router.post('/admin/products', [AdminProductsController, 'store']).as('admin.products.store')
    router
      .get('/admin/products/:id/edit', [AdminProductsController, 'edit'])
      .as('admin.products.edit')
    router
      .post('/admin/products/:id', [AdminProductsController, 'update'])
      .as('admin.products.update')
    router
      .post('/admin/products/:id/photo', [AdminProductsController, 'uploadPhoto'])
      .as('admin.products.photo')
    router
      .delete('/admin/products/:id', [AdminProductsController, 'destroy'])
      .as('admin.products.destroy')

    router.get('/admin/varieties', [AdminMasterController, 'varieties']).as('admin.varieties')
    router
      .post('/admin/varieties', [AdminMasterController, 'storeVariety'])
      .as('admin.varieties.store')
    router
      .post('/admin/varieties/:id/toggle', [AdminMasterController, 'toggleVariety'])
      .as('admin.varieties.toggle')

    router.get('/admin/champions', [AdminMasterController, 'champions']).as('admin.champions')
    router
      .post('/admin/champions', [AdminMasterController, 'storeChampion'])
      .as('admin.champions.store')
    router
      .post('/admin/champions/:id', [AdminMasterController, 'updateChampion'])
      .as('admin.champions.update')
    router
      .delete('/admin/champions/:id', [AdminMasterController, 'destroyChampion'])
      .as('admin.champions.destroy')

    router
      .get('/admin/ready-for-champions', [AdminMasterController, 'readyChampions'])
      .as('admin.ready_champions')
    router
      .post('/admin/ready-for-champions', [AdminMasterController, 'storeReadyChampion'])
      .as('admin.ready_champions.store')
    router
      .post('/admin/ready-for-champions/:id', [AdminMasterController, 'updateReadyChampion'])
      .as('admin.ready_champions.update')
    router
      .delete('/admin/ready-for-champions/:id', [AdminMasterController, 'destroyReadyChampion'])
      .as('admin.ready_champions.destroy')

    router.get('/admin/banners', [AdminMasterController, 'banners']).as('admin.banners')
    router
      .post('/admin/banners', [AdminMasterController, 'updateBanner'])
      .as('admin.banners.update')
    router
      .post('/admin/banners/full-jpg', [AdminMasterController, 'storeFullJpgBanner'])
      .as('admin.banners.full_jpg.store')
    router
      .post('/admin/banners/full-jpg/:id', [AdminMasterController, 'updateFullJpgBanner'])
      .as('admin.banners.full_jpg.update')
    router
      .delete('/admin/banners/full-jpg/:id', [AdminMasterController, 'destroyFullJpgBanner'])
      .as('admin.banners.full_jpg.destroy')
    router.get('/admin/about', [AdminMasterController, 'about']).as('admin.about')
    router
      .post('/admin/about/profile', [AdminMasterController, 'updateAboutProfile'])
      .as('admin.about.profile')
    router
      .post('/admin/about/photos', [AdminMasterController, 'uploadAboutPhotos'])
      .as('admin.about.photos.store')
    router
      .post('/admin/about/photos/:id', [AdminMasterController, 'updateAboutPhotoCaption'])
      .as('admin.about.photos.update')
    router
      .delete('/admin/about/photos/:id', [AdminMasterController, 'destroyAboutPhoto'])
      .as('admin.about.photos.destroy')

    router.get('/admin/inquiries', [AdminMasterController, 'inquiries']).as('admin.inquiries')
    router
      .post('/admin/inquiries/:id/status', [AdminMasterController, 'updateInquiryStatus'])
      .as('admin.inquiries.status')

    router
      .get('/admin/transactions', [AdminTransactionsController, 'index'])
      .as('admin.transactions')
    router
      .post('/admin/transactions', [AdminTransactionsController, 'store'])
      .as('admin.transactions.store')
    router
      .post('/admin/transactions/:id/payment', [AdminTransactionsController, 'updatePayment'])
      .as('admin.transactions.payment')

    router.get('/admin/settings', [AdminMasterController, 'settings']).as('admin.settings')
    router
      .post('/admin/settings', [AdminMasterController, 'updateSettings'])
      .as('admin.settings.update')

    router
      .get('/admin/activity-logs', [AdminMasterController, 'activityLogs'])
      .as('admin.activity_logs')
    router.get('/admin/tutorials', [AdminMasterController, 'tutorials']).as('admin.tutorials')
  })
  .use(middleware.auth())
