$url = 'https://start.spring.io/starter.zip?type=maven-project&dependencies=web,data-jpa,mysql,lombok'
$outPath = '.\mvn.zip'
Invoke-WebRequest -Uri $url -OutFile $outPath
Expand-Archive $outPath -DestinationPath . -Force
Remove-Item $outPath
