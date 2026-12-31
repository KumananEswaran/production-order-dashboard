-- DropIndex
DROP INDEX "production_orders_status_idx";

-- CreateIndex
CREATE INDEX "production_orders_status_due_date_idx" ON "production_orders"("status", "due_date");
