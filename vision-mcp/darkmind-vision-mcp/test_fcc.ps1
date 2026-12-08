$projDir = "D:\AI_Projects\DARKMIND\vision-mcp\darkmind-vision-mcp"
cd $projDir

$b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes("$projDir\test_image.png"))
$payload = @{
    model = "anthropic/nvidia_nim/nvidia/nemotron-3.5-super-vl-120b-a12b"
    messages = @(
        @{
            role = "user"
            content = @(
                @{ type = "text"; text = "What do you see in this image? Describe it briefly." }
                @{ type = "image_url"; image_url = @{ url = "data:image/png;base64,$b64" } }
            )
        }
    )
    max_tokens = 150
    temperature = 0.7
    stream = $false
}
$json = $payload | ConvertTo-Json -Depth 5
[IO.File]::WriteAllText("$projDir\request.json", $json)

$cmd = 'curl.exe -s -X POST http://127.0.0.1:8082/v1/chat/completions -H "Content-Type: application/json" --data-binary "@' + $projDir + '\request.json" --max-time 120'
Invoke-Expression $cmd