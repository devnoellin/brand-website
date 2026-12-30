export interface ExperienceCard {
  id: string
  indexLabel: string
  image: string
  aspectClass: string
  tiltClass: string
  offsetClass: string
  titleKey: string
  tagKey: string
  descKey: string
  targetRoute: string
}

export interface ExpeditionRoute {
  id: string
  code: string
  distanceKm: string
  elevationGainM: string
  durationHours: string
  difficultyKey: string
  seasonKey: string
  image: string
  titleKey: string
  summaryKey: string
  waypoints: { elevationM: number; labelKey: string }[]
}

export const EXPERIENCES_WALL: ExperienceCard[] = [
  {
    id: 'thermal-cliff',
    indexLabel: '01',
    image: '/images/exp-thermal-bath.jpg',
    aspectClass: 'aspect-[3/4]',
    tiltClass: '-rotate-[1.5deg]',
    offsetClass: 'md:col-span-5 md:col-start-1',
    titleKey: 'experiences.items.thermal.title',
    tagKey: 'experiences.items.thermal.tag',
    descKey: 'experiences.items.thermal.desc',
    targetRoute: '/stays/ridge-horizon-villa',
  },
  {
    id: 'ridge-traverse',
    indexLabel: '02',
    image: '/images/exp-ridge-trail.jpg',
    aspectClass: 'aspect-[3/4]',
    tiltClass: 'rotate-[1.8deg]',
    offsetClass: 'md:col-span-5 md:col-start-7 md:mt-24',
    titleKey: 'experiences.items.trail.title',
    tagKey: 'experiences.items.trail.tag',
    descKey: 'experiences.items.trail.desc',
    targetRoute: '/expeditions',
  },
  {
    id: 'alpine-hearth',
    indexLabel: '03',
    image: '/images/exp-alpine-dining.jpg',
    aspectClass: 'aspect-[3/4]',
    tiltClass: '-rotate-[1.2deg]',
    offsetClass: 'md:col-span-5 md:col-start-2 md:-mt-16',
    titleKey: 'experiences.items.dining.title',
    tagKey: 'experiences.items.dining.tag',
    descKey: 'experiences.items.dining.desc',
    targetRoute: '/journal/winter-hearth-and-alpine-harvest',
  },
  {
    id: 'twilight-pavilion',
    indexLabel: '04',
    image: '/images/stay-cloud-pavilion.jpg',
    aspectClass: 'aspect-[4/3]',
    tiltClass: 'rotate-[1.2deg]',
    offsetClass: 'md:col-span-6 md:col-start-7 md:mt-8',
    titleKey: 'experiences.items.stargazing.title',
    tagKey: 'experiences.items.stargazing.tag',
    descKey: 'experiences.items.stargazing.desc',
    targetRoute: '/stays/cloud-cantilever-pavilion',
  },
  {
    id: 'cedar-sanctuary',
    indexLabel: '05',
    image: '/images/stay-forest-loft.jpg',
    aspectClass: 'aspect-[4/3]',
    tiltClass: '-rotate-[1deg]',
    offsetClass: 'md:col-span-6 md:col-start-1 md:-mt-10',
    titleKey: 'experiences.items.architecture.title',
    tagKey: 'experiences.items.architecture.tag',
    descKey: 'experiences.items.architecture.desc',
    targetRoute: '/journal/architecture-of-vertical-light',
  },
  {
    id: 'winter-solstice',
    indexLabel: '06',
    image: '/images/season-winter-ridge.jpg',
    aspectClass: 'aspect-[4/3]',
    tiltClass: 'rotate-[1.4deg]',
    offsetClass: 'md:col-span-5 md:col-start-8 md:mt-16',
    titleKey: 'experiences.items.winter.title',
    tagKey: 'experiences.items.winter.tag',
    descKey: 'experiences.items.winter.desc',
    targetRoute: '/expeditions',
  },
]

export const EXPEDITION_ROUTES: readonly [ExpeditionRoute, ...ExpeditionRoute[]] = [
  {
    id: 'dawn-cloudline',
    code: 'ROUTE 01',
    distanceKm: '8.4 km',
    elevationGainM: '+460 m',
    durationHours: '4.5 hrs',
    difficultyKey: 'expeditions.levels.moderate',
    seasonKey: 'expeditions.seasons.allYear',
    image: '/images/exp-ridge-trail.jpg',
    titleKey: 'expeditions.routes.cloudline.title',
    summaryKey: 'expeditions.routes.cloudline.summary',
    waypoints: [
      { elevationM: 2180, labelKey: 'expeditions.waypoints.sanctuary' },
      { elevationM: 2340, labelKey: 'expeditions.waypoints.cedarGate' },
      { elevationM: 2640, labelKey: 'expeditions.waypoints.eastCrest' },
      { elevationM: 2180, labelKey: 'expeditions.waypoints.returnDeck' },
    ],
  },
  {
    id: 'ancient-cypress-loop',
    code: 'ROUTE 02',
    distanceKm: '5.2 km',
    elevationGainM: '+210 m',
    durationHours: '2.5 hrs',
    difficultyKey: 'expeditions.levels.gentle',
    seasonKey: 'expeditions.seasons.springAutumn',
    image: '/images/stay-forest-loft.jpg',
    titleKey: 'expeditions.routes.cypress.title',
    summaryKey: 'expeditions.routes.cypress.summary',
    waypoints: [
      { elevationM: 2050, labelKey: 'expeditions.waypoints.forestLoft' },
      { elevationM: 1890, labelKey: 'expeditions.waypoints.gorgeBridge' },
      { elevationM: 2120, labelKey: 'expeditions.waypoints.mossSpring' },
      { elevationM: 2180, labelKey: 'expeditions.waypoints.sanctuary' },
    ],
  },
  {
    id: 'frost-summit-traverse',
    code: 'ROUTE 03',
    distanceKm: '13.6 km',
    elevationGainM: '+740 m',
    durationHours: '6.5 hrs',
    difficultyKey: 'expeditions.levels.alpine',
    seasonKey: 'expeditions.seasons.winter',
    image: '/images/season-winter-ridge.jpg',
    titleKey: 'expeditions.routes.frost.title',
    summaryKey: 'expeditions.routes.frost.summary',
    waypoints: [
      { elevationM: 2180, labelKey: 'expeditions.waypoints.sanctuary' },
      { elevationM: 2490, labelKey: 'expeditions.waypoints.northPeak' },
      { elevationM: 2920, labelKey: 'expeditions.waypoints.frostSaddle' },
      { elevationM: 2320, labelKey: 'expeditions.waypoints.mirrorTarn' },
    ],
  },
]
