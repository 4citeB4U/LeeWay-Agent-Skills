<#
LEEWAY HEADER — DO NOT REMOVE

REGION: LEEWAY.SKILLS.SYNC
TAG: LEEWAY.SKILLS.SYNC.EXTERNAL.AGENT

WHAT = Synchronize approved general external Agent Skills into the canonical LeeWay Agent Skills repository
WHY = Keep research, code-understanding, prose, and video skill packages separate from the design-only synchronization receipt
WHO = Leeway Industries
WHERE = scripts/sync-external-agent-skills.ps1
WHEN = 2026
HOW = Read manifest, shallow-clone exact refs, copy declared paths, validate SKILL.md discovery, preserve license/provenance, write receipt
#>

[CmdletBinding()]
param(
    [string]$RepositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path,
    [string]$ManifestPath = (Join-Path $PSScriptRoot 'external-agent-skills.json')
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Write-Step([string]$Message) {
    Write-Host "[LeeWay Agent Skill Sync] $Message"
}

if (-not (Test-Path -LiteralPath $ManifestPath -PathType Leaf)) {
    throw "BLOCKED: manifest not found: $ManifestPath"
}
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw 'BLOCKED: git is not available on PATH.'
}

$manifest = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json
if (-not $manifest.sources -or $manifest.sources.Count -eq 0) {
    throw 'BLOCKED: manifest contains no sources.'
}
$admission = $manifest.collectiveIntelligenceAdmission
if (-not $admission -or
    [string]$admission.candidateClass -ne 'PUBLIC_COMMUNITY_SKILL_SOURCE_ONLY' -or
    [bool]$admission.customerPrivateKnowledgeAllowed -ne $false -or
    [bool]$admission.creatorApprovalRequired -ne $true -or
    [bool]$admission.runtimeActivationAllowed -ne $false -or
    [bool]$admission.learningLedgerAdmissionAllowed -ne $false) {
    throw 'BLOCKED: collective intelligence admission must remain public-source-only, Creator-reviewed and inactive.'
}

$tempRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("leeway-agent-skill-sync-" + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tempRoot -Force | Out-Null
$results = [System.Collections.Generic.List[object]]::new()

try {
    foreach ($source in $manifest.sources) {
        $id = [string]$source.id
        $repo = [string]$source.repo
        $ref = [string]$source.ref
        $sourcePath = [string]$source.sourcePath
        $destinationRelative = [string]$source.destination
        $dataClassification = [string]$source.dataClassification

        if ([string]::IsNullOrWhiteSpace($id) -or [string]::IsNullOrWhiteSpace($repo) -or [string]::IsNullOrWhiteSpace($destinationRelative)) {
            throw 'BLOCKED: manifest source is missing id, repo, or destination.'
        }
        if ($ref -notmatch '^[a-f0-9]{40}$') {
            throw "BLOCKED: manifest source ref must be an immutable 40-character commit SHA: $id"
        }
        if ($dataClassification -ne 'PUBLIC_SOURCE_ONLY') {
            throw "BLOCKED: community source is not classified PUBLIC_SOURCE_ONLY: $id"
        }
        if ($destinationRelative -ne "skills/external/$id" -or $destinationRelative.Contains('..') -or [System.IO.Path]::IsPathRooted($destinationRelative)) {
            throw "BLOCKED: community source destination escaped its isolated external skill namespace: $id"
        }
        if ($sourcePath -ne '.' -and ($sourcePath.Contains('..') -or [System.IO.Path]::IsPathRooted($sourcePath))) {
            throw "BLOCKED: community source path must remain repository-relative: $id"
        }

        Write-Step "Syncing $id from $repo@$ref"
        $cloneDir = Join-Path $tempRoot $id
        New-Item -ItemType Directory -Path $cloneDir -Force | Out-Null
        & git -C $cloneDir init --quiet
        if ($LASTEXITCODE -ne 0) { throw "FAILED: git init failed for $repo@$ref" }
        & git -C $cloneDir remote add origin "https://github.com/$repo.git"
        if ($LASTEXITCODE -ne 0) { throw "FAILED: git remote setup failed for $repo@$ref" }
        & git -C $cloneDir config core.longpaths true
        if ($LASTEXITCODE -ne 0) { throw "FAILED: git long-path setup failed for $repo@$ref" }
        & git -C $cloneDir fetch --depth 1 origin $ref
        if ($LASTEXITCODE -ne 0) { throw "FAILED: git fetch failed for $repo@$ref" }
        if ($sourcePath -ne '.') {
            & git -C $cloneDir sparse-checkout init --no-cone
            if ($LASTEXITCODE -ne 0) { throw "FAILED: git sparse-checkout initialization failed for $repo@$ref" }
            $sparsePaths = @(
                "/$sourcePath/",
                '/LICENSE',
                '/LICENSE.md',
                '/LICENSE.txt',
                '/NOTICE',
                '/NOTICE.md'
            )
            & git -C $cloneDir sparse-checkout set --no-cone @sparsePaths
            if ($LASTEXITCODE -ne 0) { throw "FAILED: git sparse-checkout setup failed for $repo@$ref" }
        }
        & git -C $cloneDir checkout --quiet --detach FETCH_HEAD
        if ($LASTEXITCODE -ne 0) { throw "FAILED: git checkout failed for $repo@$ref" }

        $commit = (& git -C $cloneDir rev-parse HEAD).Trim()
        if ($LASTEXITCODE -ne 0 -or -not $commit) { throw "FAILED: could not resolve source commit for $repo@$ref" }
        if ($commit -ne $ref) { throw "FAILED: resolved source commit did not match pinned ref for $repo" }

        $declaredSource = if ($sourcePath -eq '.') { $cloneDir } else { Join-Path $cloneDir $sourcePath }
        if (-not (Test-Path -LiteralPath $declaredSource)) {
            throw "FAILED: declared source path does not exist: $repo@$ref :: $sourcePath"
        }

        $destination = Join-Path $RepositoryRoot $destinationRelative
        $upstream = Join-Path $destination 'upstream'
        if (Test-Path -LiteralPath $upstream) { Remove-Item -LiteralPath $upstream -Recurse -Force }
        New-Item -ItemType Directory -Path $upstream -Force | Out-Null

        if ((Get-Item -LiteralPath $declaredSource).PSIsContainer) {
            Get-ChildItem -LiteralPath $declaredSource -Force |
                Where-Object { $_.Name -ne '.git' } |
                ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $upstream -Recurse -Force }
        } else {
            Copy-Item -LiteralPath $declaredSource -Destination $upstream -Force
        }

        $skillFiles = @(Get-ChildItem -LiteralPath $upstream -Filter 'SKILL.md' -File -Recurse -ErrorAction SilentlyContinue)
        if ($skillFiles.Count -eq 0) { throw "FAILED: no SKILL.md discovered after syncing $id" }

        $licenseDir = Join-Path $destination 'provenance'
        New-Item -ItemType Directory -Path $licenseDir -Force | Out-Null
        foreach ($candidate in @('LICENSE','LICENSE.md','LICENSE.txt','NOTICE','NOTICE.md')) {
            $candidatePath = Join-Path $cloneDir $candidate
            if (Test-Path -LiteralPath $candidatePath -PathType Leaf) {
                Copy-Item -LiteralPath $candidatePath -Destination (Join-Path $licenseDir $candidate) -Force
            }
        }

        $provenance = [ordered]@{
            id = $id
            name = [string]$source.name
            repository = "https://github.com/$repo"
            ref = $ref
            commit = $commit
            source_path = $sourcePath
            destination = $destinationRelative
            data_classification = $dataClassification
            synchronized_utc = [DateTime]::UtcNow.ToString('o')
            skill_files = $skillFiles.Count
        }
        $provenance | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $destination 'SOURCE.json') -Encoding utf8
        $results.Add([pscustomobject]$provenance)
    }

    $receiptDir = Join-Path $RepositoryRoot 'receipts'
    New-Item -ItemType Directory -Path $receiptDir -Force | Out-Null
    $receiptPath = Join-Path $receiptDir 'external-agent-skills-sync.json'
    [ordered]@{
        schema = 'leeway.agent-skill-sync.receipt.v1'
        status = 'PASS'
        executed_utc = [DateTime]::UtcNow.ToString('o')
        manifest_version = [string]$manifest.version
        source_count = $results.Count
        results = $results
    } | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $receiptPath -Encoding utf8

    Write-Step "PASS: synchronized $($results.Count) general Agent Skill sources. Receipt: $receiptPath"
}
finally {
    if (Test-Path -LiteralPath $tempRoot) {
        Remove-Item -LiteralPath $tempRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
}
