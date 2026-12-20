CREATE TABLE cases (
  id TEXT PRIMARY KEY,
  section TEXT NOT NULL,
  record TEXT NOT NULL,
  published INTEGER NOT NULL DEFAULT 0,
  edited INTEGER NOT NULL
);
--> statement-breakpoint
INSERT INTO cases(id,section,record,published,edited)
SELECT id,'surgery',json_object(
  'name',cat,'animal','cat','condition',procedure_type,'date',performed,
  'total',total,'covered',covered,
  'photos',CASE WHEN photo IS NULL THEN json('[]')
    WHEN photo LIKE 'cat%' THEN json_array('/cases/'||id||'/1.jpg')
    ELSE json_array(photo) END,
  'bill',bill,'shareBill',json(CASE share_bill WHEN 1 THEN 'true' ELSE 'false' END)
),published,edited FROM surgeries WHERE edited>2;
