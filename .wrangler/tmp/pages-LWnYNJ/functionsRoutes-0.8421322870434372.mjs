import { onRequestPost as __api_admin_invite_ts_onRequestPost } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\admin\\invite.ts"
import { onRequestGet as __api_admin_me_ts_onRequestGet } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\admin\\me.ts"
import { onRequestGet as __api_admin_target_ts_onRequestGet } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\admin\\target.ts"
import { onRequestPost as __api_admin_target_ts_onRequestPost } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\admin\\target.ts"
import { onRequestDelete as __api_admin_team_ts_onRequestDelete } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\admin\\team.ts"
import { onRequestGet as __api_admin_team_ts_onRequestGet } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\admin\\team.ts"
import { onRequest as __api_admin_analytics_ts_onRequest } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\admin\\analytics.ts"
import { onRequestGet as __api_force_admin_ts_onRequestGet } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\force-admin.ts"
import { onRequestGet as __api_health_ts_onRequestGet } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\health.ts"
import { onRequest as __api_blogs_ts_onRequest } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\blogs.ts"
import { onRequest as __api_products_ts_onRequest } from "C:\\Users\\nppiy\\OneDrive\\Desktop\\Nepali Bazzar\\functions\\api\\products.ts"

export const routes = [
    {
      routePath: "/api/admin/invite",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_invite_ts_onRequestPost],
    },
  {
      routePath: "/api/admin/me",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_me_ts_onRequestGet],
    },
  {
      routePath: "/api/admin/target",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_target_ts_onRequestGet],
    },
  {
      routePath: "/api/admin/target",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_target_ts_onRequestPost],
    },
  {
      routePath: "/api/admin/team",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_team_ts_onRequestDelete],
    },
  {
      routePath: "/api/admin/team",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_team_ts_onRequestGet],
    },
  {
      routePath: "/api/admin/analytics",
      mountPath: "/api/admin",
      method: "",
      middlewares: [],
      modules: [__api_admin_analytics_ts_onRequest],
    },
  {
      routePath: "/api/force-admin",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_force_admin_ts_onRequestGet],
    },
  {
      routePath: "/api/health",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_health_ts_onRequestGet],
    },
  {
      routePath: "/api/blogs",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_blogs_ts_onRequest],
    },
  {
      routePath: "/api/products",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_products_ts_onRequest],
    },
  ]