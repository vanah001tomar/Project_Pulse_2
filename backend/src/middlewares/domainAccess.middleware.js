const AppError = require("../errors/AppError");
const prisma = require("../db/prisma");
const { ROLES } = require("../constants/roles");

const parsePositiveInt = (value, fieldName) => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new AppError(`${fieldName} must be a positive integer`, 400);
  }
  return parsed;
};

const requireThemeAssignment = (themeParam = "themeId") => async (req, res, next) => {
  if (req.user?.role === ROLES.ADMIN) return next();

  const themeId = parsePositiveInt(req.params[themeParam], themeParam);
  const assignedTheme = await prisma.theme.findFirst({
    where: {
      id: themeId,
      assignments: { some: { userId: req.user.id } },
    },
    select: { id: true },
  });

  if (!assignedTheme) {
    return next(new AppError("Forbidden", 403));
  }

  return next();
};

const requireThemeOwner = (themeParam = "themeId") => async (req, res, next) => {
  if (req.user?.role === ROLES.ADMIN) return next();

  const themeId = parsePositiveInt(req.params[themeParam], themeParam);
  const theme = await prisma.theme.findUnique({
    where: { id: themeId },
    select: {
      id: true,
      createdById: true,
      assignments: {
        select: { userId: true },
      },
    },
  });

  if (!theme) {
    return next(new AppError("Forbidden", 403));
  }

  if (theme.createdById === req.user.id) {
    return next();
  }

  if (!theme.createdById) {
    const assignedUserIds = [...new Set(theme.assignments.map((item) => item.userId))];
    const canClaimLegacyOwnership =
      assignedUserIds.length === 1 && assignedUserIds[0] === req.user.id;

    if (canClaimLegacyOwnership) {
      // Backward compatibility for legacy rows created before createdById existed.
      await prisma.theme.update({
        where: { id: themeId },
        data: { createdById: req.user.id },
      });
      return next();
    }
  }

  if (theme.createdById !== req.user.id) {
    return next(new AppError("Forbidden", 403));
  }

  return next();
};

const requireEpicThemeAssignment = (epicParam = "epicId") => async (req, res, next) => {
  if (req.user?.role === ROLES.ADMIN) return next();

  const epicId = parsePositiveInt(req.params[epicParam], epicParam);
  const epic = await prisma.epic.findFirst({
    where: {
      id: epicId,
      theme: {
        assignments: { some: { userId: req.user.id } },
      },
    },
    select: { id: true },
  });

  if (!epic) {
    return next(new AppError("Forbidden", 403));
  }

  return next();
};

module.exports = {
  requireThemeAssignment,
  requireThemeOwner,
  requireEpicThemeAssignment,
};
