async function main() {
  console.log('ERP export worker scaffold is ready.')
}

main().catch((error) => {
  console.error('ERP export worker failed to start.', error)
  process.exitCode = 1
})
