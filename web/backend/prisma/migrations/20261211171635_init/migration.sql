-- CreateEnum
CREATE TYPE "Role" AS ENUM ('USER', 'TRAINER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ExperienceLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');

-- CreateEnum
CREATE TYPE "Sex" AS ENUM ('MALE', 'FEMALE', 'OTHER');

-- CreateEnum
CREATE TYPE "Weekday" AS ENUM ('MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN');

-- CreateEnum
CREATE TYPE "TrainerStatus" AS ENUM ('PENDING', 'ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "AccessStatus" AS ENUM ('PENDING', 'ACTIVE', 'REVOKED');

-- CreateEnum
CREATE TYPE "MuscleGroup" AS ENUM ('CHEST', 'BACK', 'SHOULDERS', 'BICEPS', 'TRICEPS', 'FOREARMS', 'CORE', 'GLUTES', 'QUADS', 'HAMSTRINGS', 'CALVES', 'FULL_BODY');

-- CreateEnum
CREATE TYPE "ExerciseCategory" AS ENUM ('STRENGTH', 'CARDIO', 'FLEXIBILITY', 'BALANCE');

-- CreateEnum
CREATE TYPE "VariationKind" AS ENUM ('EASIER', 'HARDER', 'ALTERNATIVE');

-- CreateEnum
CREATE TYPE "Preference" AS ENUM ('PREFER', 'AVOID');

-- CreateEnum
CREATE TYPE "GoalType" AS ENUM ('BUILD_STRENGTH', 'BUILD_MUSCLE', 'LOSE_WEIGHT', 'IMPROVE_ENDURANCE', 'IMPROVE_FLEXIBILITY', 'GENERAL_FITNESS');

-- CreateEnum
CREATE TYPE "GoalStatus" AS ENUM ('ACTIVE', 'ACHIEVED', 'ABANDONED');

-- CreateEnum
CREATE TYPE "PlanStatus" AS ENUM ('DRAFT', 'PROPOSED', 'ACTIVE', 'ARCHIVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "PlanSource" AS ENUM ('AI', 'USER', 'TRAINER');

-- CreateEnum
CREATE TYPE "ScheduleStatus" AS ENUM ('PLANNED', 'COMPLETED', 'MISSED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "SuggestionSource" AS ENUM ('AI', 'TRAINER');

-- CreateEnum
CREATE TYPE "SuggestionStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "SuggestionReason" AS ENUM ('MISSED_WORKOUT', 'SHORT_SESSION', 'EQUIPMENT_UNAVAILABLE', 'GOAL_CHANGE', 'USER_FEEDBACK', 'PROGRESS', 'TRAINER_ADVICE');

-- CreateEnum
CREATE TYPE "SessionSource" AS ENUM ('MANUAL', 'CAMERA');

-- CreateEnum
CREATE TYPE "ScanStatus" AS ENUM ('UPLOADED', 'ANALYZED', 'REJECTED', 'FAILED');

-- CreateEnum
CREATE TYPE "MealType" AS ENUM ('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK');

-- CreateEnum
CREATE TYPE "FeedbackType" AS ENUM ('FEEDBACK', 'COMPLAINT', 'PROBLEM');

-- CreateEnum
CREATE TYPE "FeedbackStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'RESOLVED');

-- CreateEnum
CREATE TYPE "ChatRole" AS ENUM ('USER', 'ASSISTANT');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('WORKOUT_REMINDER', 'MISSED_SESSION', 'PLAN_SUGGESTION', 'PROGRESS', 'TRAINER_NOTE', 'SYSTEM');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "imageUrl" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_profiles" (
    "userId" TEXT NOT NULL,
    "dateOfBirth" DATE,
    "sex" "Sex",
    "heightCm" DOUBLE PRECISION,
    "weightKg" DOUBLE PRECISION,
    "experienceLevel" "ExperienceLevel",
    "workoutDaysPerWeek" INTEGER,
    "preferredDays" "Weekday"[],
    "sessionMinutes" INTEGER,
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "onboardingCompletedAt" TIMESTAMPTZ(3),
    "cameraConsentAt" TIMESTAMPTZ(3),
    "galleryConsentAt" TIMESTAMPTZ(3),
    "pushConsentAt" TIMESTAMPTZ(3),
    "remindWorkouts" BOOLEAN NOT NULL DEFAULT true,
    "notifyMissedSessions" BOOLEAN NOT NULL DEFAULT true,
    "notifyPlanChanges" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_profiles_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "trainer_profiles" (
    "userId" TEXT NOT NULL,
    "bio" TEXT,
    "specialties" TEXT[],
    "status" "TrainerStatus" NOT NULL DEFAULT 'PENDING',
    "canSuggestPlans" BOOLEAN NOT NULL DEFAULT true,
    "canLeaveNotes" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trainer_profiles_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "trainer_access" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "trainerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "AccessStatus" NOT NULL DEFAULT 'PENDING',
    "shareWorkouts" BOOLEAN NOT NULL DEFAULT true,
    "shareNutrition" BOOLEAN NOT NULL DEFAULT false,
    "grantedAt" TIMESTAMPTZ(3),
    "revokedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trainer_access_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "equipment" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "equipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercises" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "instructions" TEXT[],
    "mediaUrl" TEXT,
    "primaryMuscle" "MuscleGroup" NOT NULL,
    "secondaryMuscles" "MuscleGroup"[],
    "difficulty" "ExperienceLevel" NOT NULL DEFAULT 'BEGINNER',
    "category" "ExerciseCategory" NOT NULL DEFAULT 'STRENGTH',
    "isTimed" BOOLEAN NOT NULL DEFAULT false,
    "poseSupported" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercise_equipment" (
    "exerciseId" UUID NOT NULL,
    "equipmentId" UUID NOT NULL,

    CONSTRAINT "exercise_equipment_pkey" PRIMARY KEY ("exerciseId","equipmentId")
);

-- CreateTable
CREATE TABLE "exercise_variations" (
    "exerciseId" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "kind" "VariationKind" NOT NULL,

    CONSTRAINT "exercise_variations_pkey" PRIMARY KEY ("exerciseId","variantId")
);

-- CreateTable
CREATE TABLE "foods" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "name" TEXT NOT NULL,
    "brand" TEXT,
    "category" TEXT,
    "caloriesPer100g" DOUBLE PRECISION NOT NULL,
    "proteinPer100g" DOUBLE PRECISION NOT NULL,
    "carbsPer100g" DOUBLE PRECISION NOT NULL,
    "fatPer100g" DOUBLE PRECISION NOT NULL,
    "fiberPer100g" DOUBLE PRECISION,
    "sugarPer100g" DOUBLE PRECISION,
    "sodiumMgPer100g" DOUBLE PRECISION,
    "source" TEXT NOT NULL DEFAULT 'admin',
    "externalId" TEXT,
    "aiLabel" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "foods_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food_servings" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "foodId" UUID NOT NULL,
    "label" TEXT NOT NULL,
    "grams" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "food_servings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_equipment" (
    "userId" TEXT NOT NULL,
    "equipmentId" UUID NOT NULL,

    CONSTRAINT "user_equipment_pkey" PRIMARY KEY ("userId","equipmentId")
);

-- CreateTable
CREATE TABLE "user_exercise_preferences" (
    "userId" TEXT NOT NULL,
    "exerciseId" UUID NOT NULL,
    "preference" "Preference" NOT NULL,

    CONSTRAINT "user_exercise_preferences_pkey" PRIMARY KEY ("userId","exerciseId")
);

-- CreateTable
CREATE TABLE "user_food_preferences" (
    "userId" TEXT NOT NULL,
    "foodId" UUID NOT NULL,
    "preference" "Preference" NOT NULL,

    CONSTRAINT "user_food_preferences_pkey" PRIMARY KEY ("userId","foodId")
);

-- CreateTable
CREATE TABLE "goals" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "type" "GoalType" NOT NULL,
    "metric" TEXT,
    "targetValue" DOUBLE PRECISION,
    "targetDate" DATE,
    "status" "GoalStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "goals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fitness_assessments" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "answers" JSONB NOT NULL,
    "resultLevel" "ExperienceLevel" NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fitness_assessments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workout_plans" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "goalId" UUID,
    "name" TEXT NOT NULL,
    "status" "PlanStatus" NOT NULL DEFAULT 'DRAFT',
    "source" "PlanSource" NOT NULL,
    "createdByTrainerId" TEXT,
    "startDate" DATE,
    "durationWeeks" INTEGER NOT NULL DEFAULT 4,
    "generationInput" JSONB,
    "explanation" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workout_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_workouts" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "planId" UUID NOT NULL,
    "weekday" "Weekday" NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "estimatedMinutes" INTEGER,

    CONSTRAINT "plan_workouts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_exercises" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "planWorkoutId" UUID NOT NULL,
    "exerciseId" UUID NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "sets" INTEGER NOT NULL,
    "reps" INTEGER,
    "durationSeconds" INTEGER,
    "restSeconds" INTEGER NOT NULL DEFAULT 60,
    "notes" TEXT,

    CONSTRAINT "plan_exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "scheduled_workouts" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "planWorkoutId" UUID NOT NULL,
    "date" DATE NOT NULL,
    "status" "ScheduleStatus" NOT NULL DEFAULT 'PLANNED',
    "plannedMinutes" INTEGER,
    "overrides" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scheduled_workouts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plan_suggestions" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "planId" UUID NOT NULL,
    "scheduledWorkoutId" UUID,
    "source" "SuggestionSource" NOT NULL,
    "trainerId" TEXT,
    "triggerSessionId" UUID,
    "reasonCode" "SuggestionReason" NOT NULL,
    "reason" TEXT NOT NULL,
    "reasonData" JSONB,
    "proposedChanges" JSONB NOT NULL,
    "status" "SuggestionStatus" NOT NULL DEFAULT 'PENDING',
    "decidedAt" TIMESTAMPTZ(3),
    "appliedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "plan_suggestions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workout_sessions" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "scheduledWorkoutId" UUID,
    "date" DATE NOT NULL,
    "startedAt" TIMESTAMPTZ(3),
    "endedAt" TIMESTAMPTZ(3),
    "durationMinutes" INTEGER,
    "source" "SessionSource" NOT NULL DEFAULT 'MANUAL',
    "effort" INTEGER,
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workout_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_exercises" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "sessionId" UUID NOT NULL,
    "exerciseId" UUID NOT NULL,
    "planExerciseId" UUID,
    "order" INTEGER NOT NULL DEFAULT 0,
    "feedback" TEXT[],
    "poseSummary" JSONB,

    CONSTRAINT "session_exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_sets" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "sessionExerciseId" UUID NOT NULL,
    "setNumber" INTEGER NOT NULL,
    "reps" INTEGER,
    "correctReps" INTEGER,
    "weightKg" DOUBLE PRECISION,
    "durationSeconds" INTEGER,

    CONSTRAINT "session_sets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food_scans" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "blobPathname" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "status" "ScanStatus" NOT NULL DEFAULT 'UPLOADED',
    "qualityIssues" TEXT[],
    "modelVersion" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "food_scans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "food_predictions" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "scanId" UUID NOT NULL,
    "rank" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "foodId" UUID,
    "confidence" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "food_predictions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meals" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "mealType" "MealType" NOT NULL,
    "eatenAt" TIMESTAMPTZ(3),
    "notes" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meal_items" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "mealId" UUID NOT NULL,
    "foodId" UUID NOT NULL,
    "scanId" UUID,
    "wasCorrected" BOOLEAN NOT NULL DEFAULT false,
    "quantityG" DOUBLE PRECISION NOT NULL,
    "calories" DOUBLE PRECISION NOT NULL,
    "proteinG" DOUBLE PRECISION NOT NULL,
    "carbsG" DOUBLE PRECISION NOT NULL,
    "fatG" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "meal_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feedback" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "type" "FeedbackType" NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "FeedbackStatus" NOT NULL DEFAULT 'OPEN',
    "response" TEXT,
    "handledById" TEXT,
    "resolvedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trainer_notes" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "trainerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "planId" UUID,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trainer_notes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_conversations" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "title" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "chat_messages" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "conversationId" UUID NOT NULL,
    "role" "ChatRole" NOT NULL,
    "content" TEXT NOT NULL,
    "context" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL DEFAULT uuidv7(),
    "userId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "data" JSONB,
    "readAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "trainer_access_userId_idx" ON "trainer_access"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "trainer_access_trainerId_userId_key" ON "trainer_access"("trainerId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "equipment_name_key" ON "equipment"("name");

-- CreateIndex
CREATE UNIQUE INDEX "exercises_name_key" ON "exercises"("name");

-- CreateIndex
CREATE UNIQUE INDEX "exercises_slug_key" ON "exercises"("slug");

-- CreateIndex
CREATE INDEX "exercises_primaryMuscle_idx" ON "exercises"("primaryMuscle");

-- CreateIndex
CREATE INDEX "exercise_equipment_equipmentId_idx" ON "exercise_equipment"("equipmentId");

-- CreateIndex
CREATE INDEX "exercise_variations_variantId_idx" ON "exercise_variations"("variantId");

-- CreateIndex
CREATE UNIQUE INDEX "foods_aiLabel_key" ON "foods"("aiLabel");

-- CreateIndex
CREATE INDEX "foods_name_idx" ON "foods"("name");

-- CreateIndex
CREATE UNIQUE INDEX "foods_source_externalId_key" ON "foods"("source", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "food_servings_foodId_label_key" ON "food_servings"("foodId", "label");

-- CreateIndex
CREATE INDEX "user_equipment_equipmentId_idx" ON "user_equipment"("equipmentId");

-- CreateIndex
CREATE INDEX "user_exercise_preferences_exerciseId_idx" ON "user_exercise_preferences"("exerciseId");

-- CreateIndex
CREATE INDEX "user_food_preferences_foodId_idx" ON "user_food_preferences"("foodId");

-- CreateIndex
CREATE INDEX "goals_userId_status_idx" ON "goals"("userId", "status");

-- CreateIndex
CREATE INDEX "fitness_assessments_userId_createdAt_idx" ON "fitness_assessments"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "workout_plans_userId_status_idx" ON "workout_plans"("userId", "status");

-- CreateIndex
CREATE INDEX "workout_plans_goalId_idx" ON "workout_plans"("goalId");

-- CreateIndex
CREATE INDEX "workout_plans_createdByTrainerId_idx" ON "workout_plans"("createdByTrainerId");

-- CreateIndex
CREATE INDEX "plan_workouts_planId_idx" ON "plan_workouts"("planId");

-- CreateIndex
CREATE INDEX "plan_exercises_planWorkoutId_idx" ON "plan_exercises"("planWorkoutId");

-- CreateIndex
CREATE INDEX "plan_exercises_exerciseId_idx" ON "plan_exercises"("exerciseId");

-- CreateIndex
CREATE INDEX "scheduled_workouts_userId_date_idx" ON "scheduled_workouts"("userId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "scheduled_workouts_planWorkoutId_date_key" ON "scheduled_workouts"("planWorkoutId", "date");

-- CreateIndex
CREATE INDEX "plan_suggestions_userId_status_idx" ON "plan_suggestions"("userId", "status");

-- CreateIndex
CREATE INDEX "plan_suggestions_planId_idx" ON "plan_suggestions"("planId");

-- CreateIndex
CREATE INDEX "plan_suggestions_scheduledWorkoutId_idx" ON "plan_suggestions"("scheduledWorkoutId");

-- CreateIndex
CREATE INDEX "plan_suggestions_trainerId_idx" ON "plan_suggestions"("trainerId");

-- CreateIndex
CREATE INDEX "plan_suggestions_triggerSessionId_idx" ON "plan_suggestions"("triggerSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "workout_sessions_scheduledWorkoutId_key" ON "workout_sessions"("scheduledWorkoutId");

-- CreateIndex
CREATE INDEX "workout_sessions_userId_date_idx" ON "workout_sessions"("userId", "date");

-- CreateIndex
CREATE INDEX "session_exercises_sessionId_idx" ON "session_exercises"("sessionId");

-- CreateIndex
CREATE INDEX "session_exercises_exerciseId_idx" ON "session_exercises"("exerciseId");

-- CreateIndex
CREATE INDEX "session_exercises_planExerciseId_idx" ON "session_exercises"("planExerciseId");

-- CreateIndex
CREATE UNIQUE INDEX "session_sets_sessionExerciseId_setNumber_key" ON "session_sets"("sessionExerciseId", "setNumber");

-- CreateIndex
CREATE UNIQUE INDEX "food_scans_blobPathname_key" ON "food_scans"("blobPathname");

-- CreateIndex
CREATE INDEX "food_scans_userId_createdAt_idx" ON "food_scans"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "food_predictions_foodId_idx" ON "food_predictions"("foodId");

-- CreateIndex
CREATE UNIQUE INDEX "food_predictions_scanId_rank_key" ON "food_predictions"("scanId", "rank");

-- CreateIndex
CREATE INDEX "meals_userId_date_idx" ON "meals"("userId", "date");

-- CreateIndex
CREATE INDEX "meal_items_mealId_idx" ON "meal_items"("mealId");

-- CreateIndex
CREATE INDEX "meal_items_foodId_idx" ON "meal_items"("foodId");

-- CreateIndex
CREATE INDEX "meal_items_scanId_idx" ON "meal_items"("scanId");

-- CreateIndex
CREATE INDEX "feedback_status_createdAt_idx" ON "feedback"("status", "createdAt");

-- CreateIndex
CREATE INDEX "feedback_userId_idx" ON "feedback"("userId");

-- CreateIndex
CREATE INDEX "feedback_handledById_idx" ON "feedback"("handledById");

-- CreateIndex
CREATE INDEX "trainer_notes_userId_createdAt_idx" ON "trainer_notes"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "trainer_notes_trainerId_idx" ON "trainer_notes"("trainerId");

-- CreateIndex
CREATE INDEX "trainer_notes_planId_idx" ON "trainer_notes"("planId");

-- CreateIndex
CREATE INDEX "chat_conversations_userId_updatedAt_idx" ON "chat_conversations"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "chat_messages_conversationId_createdAt_idx" ON "chat_messages"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "notifications_userId_readAt_idx" ON "notifications"("userId", "readAt");

-- CreateIndex
CREATE INDEX "notifications_userId_createdAt_idx" ON "notifications"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "user_profiles" ADD CONSTRAINT "user_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trainer_profiles" ADD CONSTRAINT "trainer_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trainer_access" ADD CONSTRAINT "trainer_access_trainerId_fkey" FOREIGN KEY ("trainerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trainer_access" ADD CONSTRAINT "trainer_access_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_equipment" ADD CONSTRAINT "exercise_equipment_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_equipment" ADD CONSTRAINT "exercise_equipment_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "equipment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_variations" ADD CONSTRAINT "exercise_variations_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_variations" ADD CONSTRAINT "exercise_variations_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food_servings" ADD CONSTRAINT "food_servings_foodId_fkey" FOREIGN KEY ("foodId") REFERENCES "foods"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_equipment" ADD CONSTRAINT "user_equipment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_equipment" ADD CONSTRAINT "user_equipment_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "equipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_exercise_preferences" ADD CONSTRAINT "user_exercise_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_exercise_preferences" ADD CONSTRAINT "user_exercise_preferences_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_food_preferences" ADD CONSTRAINT "user_food_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_food_preferences" ADD CONSTRAINT "user_food_preferences_foodId_fkey" FOREIGN KEY ("foodId") REFERENCES "foods"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "goals" ADD CONSTRAINT "goals_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fitness_assessments" ADD CONSTRAINT "fitness_assessments_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_plans" ADD CONSTRAINT "workout_plans_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_plans" ADD CONSTRAINT "workout_plans_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "goals"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_plans" ADD CONSTRAINT "workout_plans_createdByTrainerId_fkey" FOREIGN KEY ("createdByTrainerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_workouts" ADD CONSTRAINT "plan_workouts_planId_fkey" FOREIGN KEY ("planId") REFERENCES "workout_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_exercises" ADD CONSTRAINT "plan_exercises_planWorkoutId_fkey" FOREIGN KEY ("planWorkoutId") REFERENCES "plan_workouts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_exercises" ADD CONSTRAINT "plan_exercises_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "exercises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scheduled_workouts" ADD CONSTRAINT "scheduled_workouts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "scheduled_workouts" ADD CONSTRAINT "scheduled_workouts_planWorkoutId_fkey" FOREIGN KEY ("planWorkoutId") REFERENCES "plan_workouts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_suggestions" ADD CONSTRAINT "plan_suggestions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_suggestions" ADD CONSTRAINT "plan_suggestions_planId_fkey" FOREIGN KEY ("planId") REFERENCES "workout_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_suggestions" ADD CONSTRAINT "plan_suggestions_scheduledWorkoutId_fkey" FOREIGN KEY ("scheduledWorkoutId") REFERENCES "scheduled_workouts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_suggestions" ADD CONSTRAINT "plan_suggestions_trainerId_fkey" FOREIGN KEY ("trainerId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plan_suggestions" ADD CONSTRAINT "plan_suggestions_triggerSessionId_fkey" FOREIGN KEY ("triggerSessionId") REFERENCES "workout_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_sessions" ADD CONSTRAINT "workout_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_sessions" ADD CONSTRAINT "workout_sessions_scheduledWorkoutId_fkey" FOREIGN KEY ("scheduledWorkoutId") REFERENCES "scheduled_workouts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_exercises" ADD CONSTRAINT "session_exercises_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "workout_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_exercises" ADD CONSTRAINT "session_exercises_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "exercises"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_exercises" ADD CONSTRAINT "session_exercises_planExerciseId_fkey" FOREIGN KEY ("planExerciseId") REFERENCES "plan_exercises"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_sets" ADD CONSTRAINT "session_sets_sessionExerciseId_fkey" FOREIGN KEY ("sessionExerciseId") REFERENCES "session_exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food_scans" ADD CONSTRAINT "food_scans_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food_predictions" ADD CONSTRAINT "food_predictions_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "food_scans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "food_predictions" ADD CONSTRAINT "food_predictions_foodId_fkey" FOREIGN KEY ("foodId") REFERENCES "foods"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meals" ADD CONSTRAINT "meals_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_items" ADD CONSTRAINT "meal_items_mealId_fkey" FOREIGN KEY ("mealId") REFERENCES "meals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_items" ADD CONSTRAINT "meal_items_foodId_fkey" FOREIGN KEY ("foodId") REFERENCES "foods"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_items" ADD CONSTRAINT "meal_items_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "food_scans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "feedback" ADD CONSTRAINT "feedback_handledById_fkey" FOREIGN KEY ("handledById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trainer_notes" ADD CONSTRAINT "trainer_notes_trainerId_fkey" FOREIGN KEY ("trainerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trainer_notes" ADD CONSTRAINT "trainer_notes_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trainer_notes" ADD CONSTRAINT "trainer_notes_planId_fkey" FOREIGN KEY ("planId") REFERENCES "workout_plans"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_conversations" ADD CONSTRAINT "chat_conversations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "chat_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CHECK constraints: added by hand, Prisma's schema cannot express them.
ALTER TABLE "user_profiles"
  ADD CONSTRAINT "user_profiles_workoutDaysPerWeek_check" CHECK ("workoutDaysPerWeek" BETWEEN 1 AND 7),
  ADD CONSTRAINT "user_profiles_body_check" CHECK ("heightCm" > 0 AND "weightKg" > 0),
  ADD CONSTRAINT "user_profiles_sessionMinutes_check" CHECK ("sessionMinutes" > 0);

ALTER TABLE "trainer_access"
  ADD CONSTRAINT "trainer_access_not_self_check" CHECK ("trainerId" <> "userId");

ALTER TABLE "exercise_variations"
  ADD CONSTRAINT "exercise_variations_not_self_check" CHECK ("exerciseId" <> "variantId");

ALTER TABLE "foods"
  ADD CONSTRAINT "foods_nutrition_check" CHECK (
    "caloriesPer100g" >= 0 AND "proteinPer100g" >= 0 AND "carbsPer100g" >= 0 AND "fatPer100g" >= 0
  );

ALTER TABLE "food_servings"
  ADD CONSTRAINT "food_servings_grams_check" CHECK ("grams" > 0);

ALTER TABLE "workout_plans"
  ADD CONSTRAINT "workout_plans_durationWeeks_check" CHECK ("durationWeeks" BETWEEN 1 AND 52);

ALTER TABLE "plan_workouts"
  ADD CONSTRAINT "plan_workouts_estimatedMinutes_check" CHECK ("estimatedMinutes" > 0);

ALTER TABLE "plan_exercises"
  ADD CONSTRAINT "plan_exercises_volume_check" CHECK (
    "sets" > 0 AND "reps" > 0 AND "durationSeconds" > 0 AND "restSeconds" >= 0
  ),
  ADD CONSTRAINT "plan_exercises_target_check" CHECK ("reps" IS NOT NULL OR "durationSeconds" IS NOT NULL);

ALTER TABLE "scheduled_workouts"
  ADD CONSTRAINT "scheduled_workouts_plannedMinutes_check" CHECK ("plannedMinutes" > 0);

ALTER TABLE "workout_sessions"
  ADD CONSTRAINT "workout_sessions_durationMinutes_check" CHECK ("durationMinutes" >= 0),
  ADD CONSTRAINT "workout_sessions_effort_check" CHECK ("effort" BETWEEN 1 AND 10),
  ADD CONSTRAINT "workout_sessions_times_check" CHECK ("endedAt" >= "startedAt");

ALTER TABLE "session_sets"
  ADD CONSTRAINT "session_sets_values_check" CHECK (
    "setNumber" > 0 AND "reps" >= 0 AND "correctReps" >= 0 AND "correctReps" <= "reps"
    AND "weightKg" >= 0 AND "durationSeconds" >= 0
  );

ALTER TABLE "food_scans"
  ADD CONSTRAINT "food_scans_sizeBytes_check" CHECK ("sizeBytes" > 0);

ALTER TABLE "food_predictions"
  ADD CONSTRAINT "food_predictions_values_check" CHECK ("rank" > 0 AND "confidence" BETWEEN 0 AND 1);

ALTER TABLE "meal_items"
  ADD CONSTRAINT "meal_items_values_check" CHECK (
    "quantityG" > 0 AND "calories" >= 0 AND "proteinG" >= 0 AND "carbsG" >= 0 AND "fatG" >= 0
  );
