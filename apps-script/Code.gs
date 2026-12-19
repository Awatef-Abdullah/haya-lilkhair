function sh_(){var s=SpreadsheetApp.getActiveSpreadsheet();return s.getSheetByName('log')||s.insertSheet('log')}
function doPost(e){var d=JSON.parse(e.postData.contents);sh_().appendRow([new Date(),String(d.id).slice(0,64),d.ev==='deed'?'deed':(d.ev==='quiz'?'quiz':'visit')]);return ContentService.createTextOutput('ok')}
function doGet(){var v=sh_().getDataRange().getValues(),ids={},vis=0,dd=0,qz=0;for(var i=0;i<v.length;i++){ids[v[i][1]]=1;if(v[i][2]==='visit')vis++;if(v[i][2]==='deed')dd++;if(v[i][2]==='quiz')qz++}
return ContentService.createTextOutput(JSON.stringify({devices:Object.keys(ids).length,visits:vis,deeds:dd,quizzes:qz})).setMimeType(ContentService.MimeType.JSON)}
